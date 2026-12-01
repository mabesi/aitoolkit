#!/usr/bin/env node
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const BROWSERS = [
  process.env.CHROME_PATH,
  'google-chrome',
  'google-chrome-stable',
  'chromium',
  'chromium-browser',
].filter(Boolean);

export function findBrowser() {
  for (const candidate of BROWSERS) {
    const run = spawnSync(candidate, ['--version'], { encoding: 'utf8', timeout: 5000 });
    if (run.status === 0) return candidate;
  }
  return null;
}

function auditInPage() {
  const issues = [];
  const hasLabel = (el) => {
    if (el.getAttribute('aria-label') || el.getAttribute('aria-labelledby')) return true;
    if (el.id && document.querySelector(`label[for="${CSS.escape(el.id)}"]`)) return true;
    return Boolean(el.closest('label'));
  };
  const nameOf = (el) =>
    (el.getAttribute('aria-label') || el.textContent || el.getAttribute('title') || '').trim();

  document.querySelectorAll('a[href],button,input,select,textarea,[tabindex]').forEach((el) => {
    if (el.matches('input[type=hidden]')) return;
    const formControl = ['INPUT', 'SELECT', 'TEXTAREA'].includes(el.tagName);
    if (formControl) {
      if (!hasLabel(el) && !el.getAttribute('placeholder') && !el.getAttribute('title')) {
        issues.push({ rule: 'form-label', tag: el.tagName.toLowerCase(), html: el.outerHTML.slice(0, 160) });
      }
      return;
    }
    if (!nameOf(el) && !el.getAttribute('title')) {
      issues.push({ rule: 'accessible-name', tag: el.tagName.toLowerCase(), html: el.outerHTML.slice(0, 160) });
    }
  });

  document.querySelectorAll('img').forEach((img) => {
    if (!img.hasAttribute('alt')) {
      issues.push({ rule: 'image-alt', html: img.outerHTML.slice(0, 160) });
    }
  });

  if (!document.documentElement.lang) issues.push({ rule: 'html-lang' });
  if (!document.title.trim()) issues.push({ rule: 'document-title' });

  return {
    width: window.innerWidth,
    overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
    interactive: document.querySelectorAll('a[href],button,input,select,textarea,[tabindex]').length,
    issues,
  };
}

function parseArgs(argv) {
  const options = { target: null, widths: [320, 375, 1280], json: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--file' || arg === '--url') options.target = argv[++i];
    else if (arg === '--widths') {
      options.widths = String(argv[++i] ?? '')
        .split(',')
        .map((value) => Number.parseInt(value, 10))
        .filter((value) => Number.isInteger(value) && value > 0);
    } else if (arg === '--json') options.json = true;
    else if (!arg.startsWith('-')) options.target = arg;
    else throw new Error(`unknown option: ${arg}`);
  }
  if (!options.target) throw new Error('usage: ui-audit <file.html|url> [--widths 320,375,1280] [--json]');
  if (options.widths.length === 0) throw new Error('--widths must include at least one positive integer');
  return options;
}

async function waitForPort(profile, timeoutMs = 8000) {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    const file = path.join(profile, 'DevToolsActivePort');
    if (existsSync(file)) {
      const [port] = readFileSync(file, 'utf8').split('\n');
      return Number.parseInt(port, 10);
    }
    await new Promise((resolve) => setTimeout(resolve, 50));
  }
  throw new Error('Chrome DevTools port did not open');
}

function connectCdp(url) {
  const socket = new WebSocket(url);
  let nextId = 0;
  const pending = new Map();
  const ready = new Promise((resolve, reject) => {
    socket.addEventListener('open', resolve, { once: true });
    socket.addEventListener('error', reject, { once: true });
  });
  socket.addEventListener('message', (event) => {
    let message;
    try {
      message = JSON.parse(event.data);
    } catch {
      return;
    }
    if (!message.id || !pending.has(message.id)) return;
    const { resolve, reject } = pending.get(message.id);
    pending.delete(message.id);
    if (message.error) reject(new Error(message.error.message));
    else resolve(message.result);
  });
  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const id = ++nextId;
      pending.set(id, { resolve, reject });
      socket.send(JSON.stringify({ id, method, params }));
    });
  return { socket, ready, send };
}

async function auditTarget(browser, target, widths) {
  const profile = await mkdtemp(path.join(tmpdir(), 'agent-kit-ui-profile-'));
  const chrome = spawn(
    browser,
    [
      '--headless=new',
      '--disable-gpu',
      '--no-sandbox',
      '--hide-scrollbars',
      '--remote-debugging-port=0',
      `--user-data-dir=${profile}`,
      'about:blank',
    ],
    { stdio: 'ignore' },
  );
  try {
    const port = await waitForPort(profile);
    const pages = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
    const page = pages.find((entry) => entry.type === 'page');
    if (!page) throw new Error('no Chrome page target');
    const cdp = connectCdp(page.webSocketDebuggerUrl);
    await cdp.ready;
    try {
      await cdp.send('Page.enable');
      await cdp.send('Runtime.enable');
      const url = /^https?:\/\//.test(target) ? target : pathToFileURL(path.resolve(target)).href;
      await cdp.send('Page.navigate', { url });
      await new Promise((resolve) => setTimeout(resolve, 600));
      const results = [];
      for (const width of widths) {
        await cdp.send('Emulation.setDeviceMetricsOverride', {
          width,
          height: 900,
          screenWidth: width,
          screenHeight: 900,
          deviceScaleFactor: 1,
          mobile: false,
        });
        await cdp.send('Page.reload');
        await new Promise((resolve) => setTimeout(resolve, 300));
        const evaluation = await cdp.send('Runtime.evaluate', {
          expression: `(${auditInPage.toString()})()`,
          returnByValue: true,
        });
        if (evaluation.exceptionDetails) {
          results.push({ width, error: evaluation.exceptionDetails.text ?? 'page evaluation failed' });
        } else {
          results.push(evaluation.result.value);
        }
      }
      return results;
    } finally {
      cdp.socket.close();
    }
  } finally {
    chrome.kill('SIGKILL');
    await rm(profile, { recursive: true, force: true });
  }
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  const browser = findBrowser();
  if (!browser) throw new Error('no Chrome/Chromium found; set CHROME_PATH or install one');
  const results = await auditTarget(browser, options.target, options.widths);
  if (options.json) {
    process.stdout.write(`${JSON.stringify(results, null, 2)}\n`);
  } else {
    for (const result of results) {
      if (result.error) {
        process.stdout.write(`FAIL ${result.width}px: ${result.error}\n`);
        continue;
      }
      const label = result.overflow || result.issues.length > 0 ? 'FAIL' : 'PASS';
      process.stdout.write(
        `${label} ${result.width}px: overflow=${result.overflow} ` +
          `interactive=${result.interactive} issues=${result.issues.length}\n`,
      );
      for (const issue of result.issues) {
        process.stdout.write(`  - ${issue.rule}${issue.tag ? ` (${issue.tag})` : ''}\n`);
      }
    }
  }
  const failed = results.some((result) => result.error || result.overflow || result.issues.length > 0);
  return failed ? 1 : 0;
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))) {
  main().then(
    (code) => process.exit(code),
    (error) => {
      process.stderr.write(`${error.message}\n`);
      process.exit(2);
    },
  );
}
