#!/usr/bin/env node
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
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

function auditInPage(contrast) {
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

  if (contrast) {
    const parseColor = (value) => {
      const match = String(value).match(/rgba?\(([^)]+)\)/);
      if (!match) return null;
      const parts = match[1].split(',').map((part) => Number.parseFloat(part));
      return { r: parts[0], g: parts[1], b: parts[2], a: parts.length > 3 ? parts[3] : 1 };
    };
    const luminance = ({ r, g, b }) => {
      const channel = (value) => {
        const v = value / 255;
        return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
      };
      return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
    };
    const ratio = (a, b) => {
      const l1 = luminance(a);
      const l2 = luminance(b);
      return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
    };
    const backgroundOf = (el) => {
      let node = el;
      while (node) {
        const style = getComputedStyle(node);
        if (style.backgroundImage && style.backgroundImage !== 'none') return null;
        const color = parseColor(style.backgroundColor);
        if (color) {
          if (color.a >= 0.99) return color;
          if (color.a > 0) return null;
        }
        node = node.parentElement;
      }
      return { r: 255, g: 255, b: 255, a: 1 };
    };
    const seen = new Set();
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let node;
    let reported = 0;
    while ((node = walker.nextNode()) && reported < 10) {
      if (!node.textContent.trim()) continue;
      const el = node.parentElement;
      if (!el || seen.has(el)) continue;
      seen.add(el);
      const style = getComputedStyle(el);
      if (style.display === 'none' || style.visibility === 'hidden' || Number(style.opacity) === 0) continue;
      const fg = parseColor(style.color);
      const bg = backgroundOf(el);
      if (!fg || fg.a < 0.99 || !bg) continue;
      const size = Number.parseFloat(style.fontSize);
      const bold = style.fontWeight === 'bold' || Number(style.fontWeight) >= 700;
      const large = size >= 24 || (size >= 18.66 && bold);
      const required = large ? 3 : 4.5;
      const value = ratio(fg, bg);
      if (value + 0.01 < required) {
        issues.push({
          rule: 'contrast',
          ratio: Number(value.toFixed(2)),
          required,
          color: style.color,
          background: `rgb(${bg.r}, ${bg.g}, ${bg.b})`,
          html: el.outerHTML.slice(0, 160),
        });
        reported += 1;
      }
    }
  }

  return {
    width: window.innerWidth,
    overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
    interactive: document.querySelectorAll('a[href],button,input,select,textarea,[tabindex]').length,
    issues,
  };
}

function parseArgs(argv) {
  const options = { target: null, widths: [320, 375, 1280], json: false, consoleErrors: false, contrast: false, keyboard: false, focusStyle: false, screenshots: null, baseline: null, maxDiff: 0.01, flow: null, flowTimeout: 5000, wait: 600 };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--file' || arg === '--url') options.target = argv[++i];
    else if (arg === '--widths') {
      options.widths = String(argv[++i] ?? '')
        .split(',')
        .map((value) => Number.parseInt(value, 10))
        .filter((value) => Number.isInteger(value) && value > 0);
    } else if (arg === '--json') options.json = true;
    else if (arg === '--console') options.consoleErrors = true;
    else if (arg === '--contrast') options.contrast = true;
    else if (arg === '--keyboard') options.keyboard = true;
    else if (arg === '--focus-style') options.focusStyle = true;
    else if (arg === '--baseline') options.baseline = path.resolve(argv[++i]);
    else if (arg === '--max-diff') options.maxDiff = Number.parseFloat(argv[++i]);
    else if (arg === '--flow') options.flow = path.resolve(argv[++i]);
    else if (arg === '--flow-timeout') options.flowTimeout = Number.parseInt(argv[++i], 10);
    else if (arg === '--screenshots') options.screenshots = path.resolve(argv[++i]);
    else if (arg === '--wait') options.wait = Number.parseInt(argv[++i], 10);
    else if (!arg.startsWith('-')) options.target = arg;
    else throw new Error(`unknown option: ${arg}`);
  }
  if (!options.target) {
    throw new Error(
      'usage: ui-audit <file.html|url> [--widths 320,375,1280] [--console] [--contrast] [--keyboard] [--focus-style] [--flow file] [--screenshots dir] [--baseline dir] [--json]',
    );
  }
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
  const listeners = new Map();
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
    if (message.method) {
      for (const listener of listeners.get(message.method) ?? []) listener(message.params);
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
  const on = (method, listener) => {
    const list = listeners.get(method) ?? [];
    list.push(listener);
    listeners.set(method, list);
  };
  return { socket, ready, send, on };
}

async function evaluate(cdp, expression) {
  const result = await cdp.send('Runtime.evaluate', {
    expression,
    returnByValue: true,
    awaitPromise: true,
  });
  if (result.exceptionDetails) {
    throw new Error(result.exceptionDetails.text ?? 'page evaluation failed');
  }
  return result.result.value;
}

async function waitFor(cdp, expression, timeoutMs) {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    try {
      if (await evaluate(cdp, expression)) return true;
    } catch {
      // the page may still be navigating; retry until the timeout
    }
    await new Promise((resolve) => setTimeout(resolve, 150));
  }
  return false;
}

async function hoverElement(cdp, selector) {
  const point = await evaluate(
    cdp,
    `(() => {
      const el = document.querySelector(${JSON.stringify(selector)});
      if (!el) return null;
      el.scrollIntoView({ block: 'center', behavior: 'instant' });
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return null;
      return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
    })()`,
  );
  if (!point) throw new Error(`hover: selector not found or not visible: ${selector}`);
  await new Promise((resolve) => setTimeout(resolve, 50));
  await cdp.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: point.x, y: point.y });
}

async function uploadFiles(cdp, selector, files) {
  const resolved = files.map((file) => path.resolve(process.cwd(), file));
  for (const file of resolved) {
    if (!existsSync(file)) throw new Error(`upload: file not found: ${file}`);
  }
  await cdp.send('DOM.enable');
  const { root } = await cdp.send('DOM.getDocument', { depth: -1 });
  const { nodeId } = await cdp.send('DOM.querySelector', { nodeId: root.nodeId, selector });
  if (!nodeId) throw new Error(`upload: selector not found: ${selector}`);
  await cdp.send('DOM.setFileInputFiles', { nodeId, files: resolved });
  await evaluate(
    cdp,
    `(() => {
      const el = document.querySelector(${JSON.stringify(selector)});
      if (!el) return false;
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
      return true;
    })()`,
  );
}

async function openTab(port, url) {
  if (!/^https?:\/\//i.test(url)) {
    throw new Error('openTab: only http(s) URLs are supported');
  }
  const response = await fetch(`http://127.0.0.1:${port}/json/new?${encodeURIComponent(url)}`, {
    method: 'PUT',
  });
  if (!response.ok) throw new Error(`openTab failed: HTTP ${response.status}`);
  const target = await response.json();
  const tab = connectCdp(target.webSocketDebuggerUrl);
  await tab.ready;
  await tab.send('Page.enable');
  await tab.send('Runtime.enable');
  return { id: target.id, cdp: tab };
}

async function closeTab(port, tab) {
  try {
    tab.cdp.socket.close();
  } catch {
    // ignore a socket that already closed
  }
  try {
    await fetch(`http://127.0.0.1:${port}/json/close/${tab.id}`);
  } catch {
    // the tab may already be gone
  }
}

async function runFlow(cdp, flow, timeoutMs, context = {}) {
  const tabs = [{ id: null, cdp }];
  let activeIndex = 0;

  try {
    for (const step of flow) {
      const active = tabs[activeIndex].cdp;
      if (step.openTab !== undefined) {
        if (!context.port) throw new Error('openTab requires an http(s) target');
        tabs.push(await openTab(context.port, String(step.openTab)));
        activeIndex = tabs.length - 1;
      } else if (step.switchTab !== undefined) {
        const index = Number(step.switchTab);
        if (!Number.isInteger(index) || index < 0 || index >= tabs.length) {
          throw new Error(`switchTab: no tab ${step.switchTab}`);
        }
        activeIndex = index;
      } else if (step.closeTab !== undefined) {
        if (activeIndex === 0) throw new Error('closeTab: cannot close the main tab');
        const [tab] = tabs.splice(activeIndex, 1);
        await closeTab(context.port, tab);
        activeIndex = 0;
      } else if (step.fill !== undefined) {
        const ok = await evaluate(
          active,
          `(() => { const el = document.querySelector(${JSON.stringify(step.fill)}); if (!el) return false; el.focus(); el.value = ${JSON.stringify(step.value ?? '')}; el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); return true; })()`,
        );
        if (!ok) throw new Error(`fill: selector not found: ${step.fill}`);
      } else if (step.click !== undefined) {
        const ok = await evaluate(
          active,
          `(() => { const el = document.querySelector(${JSON.stringify(step.click)}); if (!el) return false; el.click(); return true; })()`,
        );
        if (!ok) throw new Error(`click: selector not found: ${step.click}`);
      } else if (step.hover !== undefined) {
        await hoverElement(active, step.hover);
      } else if (step.upload !== undefined) {
        const files = Array.isArray(step.files) ? step.files : step.file ? [step.file] : [];
        if (files.length === 0) throw new Error('upload: file or files is required');
        await uploadFiles(active, step.upload, files);
      } else if (step.expectText !== undefined) {
        const ok = await waitFor(
          active,
          `document.body.innerText.includes(${JSON.stringify(step.expectText)})`,
          timeoutMs,
        );
        if (!ok) throw new Error(`expectText not found: ${step.expectText}`);
      } else if (step.expectUrl !== undefined) {
        const ok = await waitFor(
          active,
          `location.href.includes(${JSON.stringify(step.expectUrl)})`,
          timeoutMs,
        );
        if (!ok) throw new Error(`expectUrl not found: ${step.expectUrl}`);
      } else if (step.wait !== undefined) {
        await new Promise((resolve) => setTimeout(resolve, Number(step.wait) || 0));
      } else {
        throw new Error(`unknown flow step: ${JSON.stringify(step)}`);
      }
    }
    return { ok: true, steps: flow.length };
  } catch (error) {
    return { ok: false, error: error.message };
  } finally {
    while (tabs.length > 1) {
      await closeTab(context.port, tabs.pop());
    }
  }
}

function slugFor(target) {
  return String(target)
    .replace(/^https?:\/\//, '')
    .replace(/[^a-z0-9.-]+/gi, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60) || 'page';
}

async function runKeyboard(cdp, checkStyle = false) {
  const focusables = await evaluate(
    cdp,
    `(() => {
      if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
      const selector = 'a[href],button,input:not([type=hidden]),select,textarea,[tabindex]:not([tabindex="-1"])';
      return [...document.querySelectorAll(selector)]
        .filter((el) => {
          const rect = el.getBoundingClientRect();
          const style = getComputedStyle(el);
          return rect.width > 0 && rect.height > 0 && style.display !== 'none' && style.visibility !== 'hidden';
        })
        .map((el, index) => {
          el.setAttribute('data-ks-focus', String(index));
          const name = (el.getAttribute('aria-label') || el.textContent || el.name || '').trim().slice(0, 60);
          const style = getComputedStyle(el);
          return {
            index,
            tag: el.tagName.toLowerCase(),
            name,
            style: [
              style.outlineStyle,
              style.outlineWidth,
              style.outlineColor,
              style.outlineOffset,
              style.boxShadow,
              style.borderColor,
              style.backgroundColor,
            ].join('|'),
          };
        });
    })()`,
  );
  if (!Array.isArray(focusables) || focusables.length === 0) {
    return { ok: true, focusables: 0, order: [], unreached: [], missing: [] };
  }
  const order = [];
  const missing = [];
  for (let step = 0; step < focusables.length + 2; step += 1) {
    await cdp.send('Input.dispatchKeyEvent', {
      type: 'keyDown',
      key: 'Tab',
      code: 'Tab',
      windowsVirtualKeyCode: 9,
      nativeVirtualKeyCode: 9,
    });
    await cdp.send('Input.dispatchKeyEvent', {
      type: 'keyUp',
      key: 'Tab',
      code: 'Tab',
      windowsVirtualKeyCode: 9,
      nativeVirtualKeyCode: 9,
    });
    await new Promise((resolve) => setTimeout(resolve, 40));
    const active = await evaluate(
      cdp,
      `(() => {
        const el = document.activeElement;
        if (!el) return null;
        const s = getComputedStyle(el);
        return {
          index: el.getAttribute('data-ks-focus'),
          style: [
            s.outlineStyle,
            s.outlineWidth,
            s.outlineColor,
            s.outlineOffset,
            s.boxShadow,
            s.borderColor,
            s.backgroundColor,
          ].join('|'),
        };
      })()`,
    );
    if (active && active.index !== null) {
      const index = Number(active.index);
      order.push(index);
      if (checkStyle && focusables[index] && active.style === focusables[index].style) {
        missing.push({ index, tag: focusables[index].tag, name: focusables[index].name });
      }
    }
  }
  await evaluate(
    cdp,
    `document.querySelectorAll('[data-ks-focus]').forEach((el) => el.removeAttribute('data-ks-focus'))`,
  );
  const reached = new Set(order);
  const unreached = focusables.filter((item) => !reached.has(item.index));
  return {
    ok: unreached.length === 0 && missing.length === 0,
    focusables: focusables.length,
    order,
    unreached,
    missing,
  };
}

async function imageDiff(cdp, currentPath, baselinePath) {
  const current = readFileSync(currentPath).toString('base64');
  const baseline = readFileSync(baselinePath).toString('base64');
  const result = await cdp.send('Runtime.evaluate', {
    expression: `(async () => {
      const load = (src) => new Promise((resolve, reject) => {
        const image = new Image();
        image.onload = () => resolve(image);
        image.onerror = reject;
        image.src = src;
      });
      const [a, b] = await Promise.all([
        load('data:image/png;base64,${current}'),
        load('data:image/png;base64,${baseline}')
      ]);
      const width = Math.min(a.width, b.width);
      const height = Math.min(a.height, b.height);
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const context = canvas.getContext('2d');
      context.drawImage(a, 0, 0);
      const left = context.getImageData(0, 0, width, height).data;
      context.clearRect(0, 0, width, height);
      context.drawImage(b, 0, 0);
      const right = context.getImageData(0, 0, width, height).data;
      let diff = 0;
      for (let i = 0; i < left.length; i += 4) {
        if (
          Math.abs(left[i] - right[i]) > 10 ||
          Math.abs(left[i + 1] - right[i + 1]) > 10 ||
          Math.abs(left[i + 2] - right[i + 2]) > 10
        ) diff += 1;
      }
      return { ratio: diff / (width * height), width, height };
    })()`,
    awaitPromise: true,
    returnByValue: true,
  });
  if (result.exceptionDetails) throw new Error(result.exceptionDetails.text ?? 'image diff failed');
  return result.result.value;
}

async function auditTarget(browser, target, widths, options = {}) {
  const profile = await mkdtemp(path.join(tmpdir(), 'kitskill-ui-profile-'));
  const args = [
    '--headless=new',
    '--disable-gpu',
    '--disable-dev-shm-usage',
    '--no-sandbox',
    '--hide-scrollbars',
    '--remote-debugging-port=0',
    `--user-data-dir=${profile}`,
    'about:blank',
  ];

  let chrome = null;
  let port = null;
  let failure = null;
  for (let attempt = 0; attempt < 3 && port === null; attempt += 1) {
    const stderr = [];
    const child = spawn(browser, args, { stdio: ['ignore', 'ignore', 'pipe'], detached: true });
    child.on('error', (error) => stderr.push(String(error.message ?? error)));
    child.stderr?.on('data', (chunk) => {
      if (stderr.join('').length < 4096) stderr.push(chunk.toString());
    });
    try {
      port = await waitForPort(profile, 20000);
      chrome = child;
    } catch (error) {
      failure = error;
      failure.detail = stderr.join('').trim().slice(-600);
      try {
        process.kill(-child.pid, 'SIGKILL');
      } catch {
        child.kill('SIGKILL');
      }
      await rm(profile, { recursive: true, force: true });
      await mkdir(profile, { recursive: true });
    }
  }
  if (port === null) {
    await rm(profile, { recursive: true, force: true });
    const detail = failure?.detail ? `: ${failure.detail}` : '';
    throw new Error(`Chrome DevTools port did not open after 3 attempts${detail}`);
  }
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
      const consoleErrors = new Set();
      cdp.on('Runtime.consoleAPICalled', (params) => {
        if (params.type !== 'error') return;
        const text = (params.args ?? [])
          .map((arg) => arg.value ?? arg.description ?? '')
          .filter(Boolean)
          .join(' ');
        consoleErrors.add(text || 'console.error');
      });
      cdp.on('Runtime.exceptionThrown', (params) => {
        consoleErrors.add(params.exceptionDetails?.text ?? 'uncaught exception');
      });
      const url = /^https?:\/\//.test(target) ? target : pathToFileURL(path.resolve(target)).href;
      await cdp.send('Page.navigate', { url });
      await new Promise((resolve) => setTimeout(resolve, options.wait ?? 600));
      const flow = options.flow ? JSON.parse(readFileSync(options.flow, 'utf8')) : null;
      if (flow && !Array.isArray(flow)) throw new Error('flow must be a JSON array');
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
        await new Promise((resolve) => setTimeout(resolve, options.wait ?? 300));
        const evaluation = await cdp.send('Runtime.evaluate', {
          expression: `(${auditInPage.toString()})(${Boolean(options.contrast)})`,
          returnByValue: true,
        });
        if (evaluation.exceptionDetails) {
          results.push({ width, error: evaluation.exceptionDetails.text ?? 'page evaluation failed' });
        } else {
          const result = evaluation.result.value;
          if (options.screenshots) {
            const shot = await cdp.send('Page.captureScreenshot', { format: 'png' });
            await mkdir(options.screenshots, { recursive: true });
            const file = path.join(options.screenshots, `${slugFor(target)}-${width}.png`);
            await writeFile(file, Buffer.from(shot.data, 'base64'));
            result.screenshot = file;
          }
          if (options.consoleErrors) result.consoleErrors = [...consoleErrors];
          results.push(result);
        }
      }
      if (flow) {
        const flowResult = await runFlow(cdp, flow, options.flowTimeout ?? 5000, { port });
        if (results[0]) results[0].flow = flowResult;
      }
      if (options.keyboard || options.focusStyle) {
        const keyboard = await runKeyboard(cdp, options.focusStyle);
        if (results[0]) results[0].keyboard = keyboard;
      }
      if (options.baseline && options.screenshots) {
        for (const result of results) {
          if (!result.screenshot) continue;
          const baselineFile = path.join(options.baseline, path.basename(result.screenshot));
          if (!existsSync(baselineFile)) {
            result.diff = { ok: false, error: `baseline missing: ${baselineFile}` };
            continue;
          }
          try {
            const diff = await imageDiff(cdp, result.screenshot, baselineFile);
            result.diff = { ...diff, ok: diff.ratio <= options.maxDiff };
          } catch (error) {
            result.diff = { ok: false, error: error.message };
          }
        }
      }
      return results;
    } finally {
      cdp.socket.close();
    }
  } finally {
    try {
      process.kill(-chrome.pid, 'SIGKILL');
    } catch {
      chrome.kill('SIGKILL');
    }
    await rm(profile, { recursive: true, force: true });
  }
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  if (options.baseline && !options.screenshots) {
    throw new Error('--baseline requires --screenshots');
  }
  const browser = findBrowser();
  if (!browser) throw new Error('no Chrome/Chromium found; set CHROME_PATH or install one');
  const results = await auditTarget(browser, options.target, options.widths, options);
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
          `interactive=${result.interactive} issues=${result.issues.length}` +
          (result.consoleErrors ? ` console=${result.consoleErrors.length}` : '') +
          (result.flow ? ` flow=${result.flow.ok ? 'PASS' : 'FAIL'}` : '') +
          (result.keyboard ? ` keyboard=${result.keyboard.ok ? 'PASS' : 'FAIL'}` : '') +
          (result.keyboard?.missing?.length ? ` focus-missing=${result.keyboard.missing.length}` : '') +
          (result.diff
            ? ` diff=${result.diff.ok ? (result.diff.ratio * 100).toFixed(1) + '%' : 'FAIL'}`
            : '') +
          '\n',
      );
      for (const issue of result.issues) {
        process.stdout.write(`  - ${issue.rule}${issue.tag ? ` (${issue.tag})` : ''}\n`);
      }
    }
  }
  const failed = results.some(
    (result) =>
      result.error ||
      result.overflow ||
      result.issues.length > 0 ||
      (options.consoleErrors && result.consoleErrors.length > 0) ||
      (result.flow && !result.flow.ok) ||
      (result.keyboard && !result.keyboard.ok) ||
      (result.diff && !result.diff.ok),
  );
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
