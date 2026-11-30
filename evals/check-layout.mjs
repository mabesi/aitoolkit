#!/usr/bin/env node
// Layout probe for the round 2 design eval. Requires a local Chrome binary.
// Usage: node evals/check-layout.mjs <file-or-dir> [file-or-dir...]
// Exits 1 when a page has unintended overflow, clipped text, offscreen controls,
// or a horizontal scroller with no visible affordance at 320/390 px.
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdtemp, rm, stat } from 'node:fs/promises';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const WIDTHS = [320, 390];
const HEIGHT = 844;
const CHROME_CANDIDATES = [
  process.env.CHROME_PATH,
  '/bin/google-chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/google-chrome-stable',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
].filter(Boolean);

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function freePort() {
  return new Promise((resolve, reject) => {
    const server = createServer();
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      server.close(() => resolve(port));
    });
  });
}

async function waitForJson(url, attempts = 80) {
  for (let i = 0; i < attempts; i += 1) {
    try {
      const response = await fetch(url);
      if (response.ok) return response.json();
    } catch {
      // Chrome is still starting.
    }
    await sleep(100);
  }
  throw new Error(`Chrome did not expose ${url}`);
}

function connect(wsUrl) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(wsUrl);
    ws.addEventListener('error', reject, { once: true });
    ws.addEventListener('open', () => {
      let sequence = 0;
      const pending = new Map();
      ws.addEventListener('message', (event) => {
        const message = JSON.parse(event.data);
        if (!message.id || !pending.has(message.id)) return;
        const { resolve: done, reject: fail } = pending.get(message.id);
        pending.delete(message.id);
        if (message.error) fail(new Error(message.error.message));
        else done(message.result);
      });
      const send = (method, params = {}, sessionId) => {
        const id = (sequence += 1);
        ws.send(JSON.stringify({ id, method, params, sessionId }));
        return new Promise((done, fail) => pending.set(id, { resolve: done, reject: fail }));
      };
      resolve({ ws, send });
    });
  });
}

const PROBE = `(() => {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const text = (el) => (el.getAttribute('aria-label') || el.innerText || el.value || el.placeholder || el.tagName || '').trim().replace(/\\s+/g, ' ').slice(0, 70);
  const visible = (el) => {
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    if (r.width < 2 || r.height < 2) return false;
    if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) === 0) return false;
    if (el.closest('[aria-hidden="true"]') || el.closest('dialog:not([open])')) return false;
    return true;
  };
  const scrollerAncestor = (el) => {
    for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
      const cs = getComputedStyle(p);
      if (/(auto|scroll)/.test(cs.overflowX) && p.scrollWidth > p.clientWidth + 1) return p;
    }
    return null;
  };
  const offscreen = [];
  for (const el of document.querySelectorAll('button,a[href],input,select,textarea,label,h1,h2,h3,p,li,[role="button"]')) {
    if (!visible(el) || scrollerAncestor(el) || el.closest('svg')) continue;
    const label = text(el);
    const position = getComputedStyle(el).position;
    const skipLink = el.matches('a[href^="#"]') &&
      (/(skip|pular|saltar)/i.test(label) ||
        (/(ir para|go to)/i.test(label) && position === 'absolute' && el.getBoundingClientRect().left < 0));
    if (skipLink) continue;
    const r = el.getBoundingClientRect();
    if (r.right > vw + 2 || r.left < -2) {
      offscreen.push({ tag: el.tagName.toLowerCase(), text: label, left: Math.round(r.left), right: Math.round(r.right) });
    }
  }
  const clipped = [];
  for (const el of document.querySelectorAll('body *')) {
    if (!visible(el)) continue;
    const cs = getComputedStyle(el);
    if (!/(hidden|clip)/.test(cs.overflowX)) continue;
    if (el.scrollWidth <= el.clientWidth + 1) continue;
    if (cs.textOverflow === 'ellipsis') continue;
    if (cs.clip && cs.clip !== 'auto') continue;
    const r = el.getBoundingClientRect();
    if (r.width < 8 || r.height < 8) continue;
    if (el.children.length > 0) continue;
    if ((el.innerText || '').trim().length < 2) continue;
    clipped.push({ tag: el.tagName.toLowerCase(), text: text(el), scrollWidth: el.scrollWidth, clientWidth: el.clientWidth });
  }
  const scrollers = [];
  for (const el of document.querySelectorAll('body *')) {
    if (!visible(el)) continue;
    const cs = getComputedStyle(el);
    if (!/(auto|scroll)/.test(cs.overflowX)) continue;
    if (el.scrollWidth <= el.clientWidth + 1) continue;
    const r = el.getBoundingClientRect();
    const ownMask = (cs.maskImage && cs.maskImage !== 'none') || (cs.webkitMaskImage && cs.webkitMaskImage !== 'none');
    const parent = el.parentElement;
    const pseudoFade = [el, parent].filter(Boolean).some((node) =>
      ['::before', '::after'].some((pseudo) => {
        const ps = getComputedStyle(node, pseudo);
        const width = Number.parseFloat(ps.width);
        return ps.content !== 'none' && ps.content !== 'normal' && width > 4 &&
          /gradient/.test(ps.backgroundImage || '');
      }));
    const siblingFade = [...(parent ? parent.children : [])].some((sib) => {
      if (sib === el) return false;
      const ss = getComputedStyle(sib);
      return ss.position === 'absolute' && Number.parseFloat(ss.width) > 4 &&
        /gradient/.test(ss.backgroundImage || '');
    });
    const mask = ownMask || pseudoFade || siblingFade;
    const control = [...(el.parentElement ? el.parentElement.children : [])].some((sib) =>
      sib !== el && /(next|próxim|proxim|anterior|prev|arrow|seta|→|←)/i.test(sib.getAttribute('aria-label') || sib.textContent || ''));
    let edgePeek = false;
    for (const child of el.children) {
      const cr = child.getBoundingClientRect();
      if (cr.width > 0 && cr.right > r.right + 2 && cr.left < r.right - 8) { edgePeek = true; break; }
    }
    const scrollbarVisible = cs.scrollbarWidth !== 'none' && (el.offsetHeight - el.clientHeight) > 1;
    scrollers.push({
      tag: el.tagName.toLowerCase(),
      text: text(el),
      affordance: mask || control || scrollbarVisible,
      mask,
      control,
      edgePeek,
      scrollbarVisible,
      scrollbarHidden: cs.scrollbarWidth === 'none',
    });
  }
  return {
    vw,
    vh,
    pageOverflow: Math.max(0, document.documentElement.scrollWidth - vw, document.body.scrollWidth - vw),
    offscreen: offscreen.slice(0, 8),
    clipped: clipped.slice(0, 8),
    scrollers: scrollers.slice(0, 8),
  };
})()`;

async function resolvePages(inputs) {
  const pages = [];
  for (const input of inputs) {
    const resolved = path.resolve(input);
    const info = await stat(resolved);
    if (info.isDirectory()) {
      const nested = path.join(resolved, 'index.html');
      if (existsSync(nested)) pages.push(nested);
    } else {
      pages.push(resolved);
    }
  }
  return pages;
}

async function probePage({ send, page, width }) {
  await send('Emulation.setDeviceMetricsOverride', {
    width,
    height: HEIGHT,
    deviceScaleFactor: 1,
    mobile: width < 600,
  });
  await send('Page.navigate', { url: pathToFileURL(page).href });
  await sleep(900);
  const result = await send('Runtime.evaluate', {
    expression: PROBE,
    returnByValue: true,
    awaitPromise: true,
  });
  if (result.exceptionDetails) throw new Error(result.exceptionDetails.text);
  const data = result.result.value;
  if (process.env.DEBUG_LAYOUT) console.log(JSON.stringify({ page, width, ...data }));
  const issues = [];
  if (data.pageOverflow > 1) issues.push(`page scrolls horizontally by ${data.pageOverflow}px`);
  for (const item of data.offscreen) issues.push(`offscreen ${item.tag} "${item.text}"`);
  for (const item of data.clipped) {
    issues.push(`clipped ${item.tag} "${item.text}" (${item.clientWidth}/${item.scrollWidth}px)`);
  }
  for (const item of data.scrollers) {
    if (!item.affordance) {
      issues.push(`horizontal scroller "${item.text}" has no visible affordance`);
    }
  }
  return { page, width, issues, data };
}

const inputs = process.argv.slice(2);
if (inputs.length === 0) inputs.push('index.html');
const pages = await resolvePages(inputs);
if (pages.length === 0) {
  console.error('layout check: no index.html found');
  process.exit(2);
}

const chrome = CHROME_CANDIDATES.find((candidate) => existsSync(candidate));
if (!chrome) {
  console.error('layout check: Chrome not found (set CHROME_PATH)');
  process.exit(2);
}

const port = await freePort();
const profile = await mkdtemp(path.join(tmpdir(), 'agent-kit-layout-'));
const child = spawn(
  chrome,
  [
    '--headless=new',
    '--no-sandbox',
    '--disable-gpu',
    '--disable-dev-shm-usage',
    '--no-first-run',
    '--no-default-browser-check',
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${profile}`,
    'about:blank',
  ],
  { stdio: 'ignore' },
);

let ws;
try {
  const version = await waitForJson(`http://127.0.0.1:${port}/json/version`);
  const connected = await connect(version.webSocketDebuggerUrl);
  ws = connected.ws;
  const { send } = connected;
  const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
  await send('Page.enable', {}, sessionId);
  await send('Runtime.enable', {}, sessionId);

  let failed = false;
  for (const page of pages) {
    for (const width of WIDTHS) {
      const result = await probePage({ send: (method, params) => send(method, params, sessionId), page, width });
      const ok = result.issues.length === 0;
      failed ||= !ok;
      console.log(`${ok ? 'PASS' : 'FAIL'} ${path.basename(page)} @${width}px`);
      for (const issue of result.issues) console.log(`  - ${issue}`);
    }
  }
  process.exitCode = failed ? 1 : 0;
  await send('Target.closeTarget', { targetId });
} catch (error) {
  console.error(`layout check failed: ${error.message}`);
  process.exitCode = 2;
} finally {
  try {
    ws?.close();
  } catch {
    // Already closed.
  }
  child.kill('SIGKILL');
  await rm(profile, { recursive: true, force: true });
}
