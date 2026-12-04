import { createServer } from 'node:http';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';
import assert from 'node:assert/strict';

import { findBrowser } from '../templates/scripts/ui-audit.mjs';

const execFileAsync = promisify(execFile);
const script = path.resolve('templates/scripts/ui-audit.mjs');
const browser = findBrowser();

const GOOD = `<!doctype html>
<html lang="en"><head><title>Served good</title></head>
<body style="margin:0">
  <label for="name">Name</label><input id="name">
  <button>Save</button>
  <img src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==" alt="logo">
</body></html>`;

const FORM = `<!doctype html>
<html lang="en"><head><title>Form</title></head>
<body style="margin:0;background:#fff">
  <label for="email">Email</label><input id="email">
  <label for="password">Password</label><input id="password" type="password">
  <button id="submit" type="button">Sign in</button>
  <div id="result"></div>
  <script>
    document.getElementById('submit').addEventListener('click', function () {
      document.getElementById('result').textContent = 'Welcome';
    });
  </script>
</body></html>`;

const CONTRAST = `<!doctype html>
<html lang="en"><head><title>Contrast</title></head>
<body style="margin:0;background:#fff">
  <p style="color:#aaa;font-size:14px">low contrast text</p>
</body></html>`;

const POPUP = `<!doctype html>
<html lang="en"><head><title>Popup</title></head>
<body style="margin:0"><p>Second tab</p></body></html>`;

const INTERACTIVE = `<!doctype html>
<html lang="en"><head><title>Interactive</title>
<style>#hover{width:120px;height:40px}</style></head>
<body style="margin:0">
  <button id="hover">Hover</button>
  <label for="file">File</label><input id="file" type="file">
  <div id="out">idle</div>
  <script>
    document.getElementById('hover').addEventListener('mouseenter', function () {
      document.getElementById('out').textContent = 'hovered';
    });
    document.getElementById('file').addEventListener('change', function () {
      const file = document.getElementById('file').files[0];
      document.getElementById('out').textContent = file ? file.name : 'none';
    });
  </script>
</body></html>`;

const FOCUS = `<!doctype html>
<html lang="en"><head><title>Focus</title>
<style>
  button { margin: 8px; }
  #bad { outline: none; }
  #good:focus-visible { outline: 3px solid #000; }
</style></head>
<body style="margin:0">
  <button id="bad">Bad</button>
  <button id="good">Good</button>
</body></html>`;

const FOCUS_OK = `<!doctype html>
<html lang="en"><head><title>Focus ok</title>
<style>
  button { margin: 8px; }
  button:focus-visible { outline: 3px solid #000; }
</style></head>
<body style="margin:0"><button id="good">Good</button></body></html>`;

const BAD = `<!doctype html>
<html lang="en"><head><title>Served bad</title>
<script>console.error('boom');</script></head>
<body style="margin:0">
  <div style="width:600px">wide</div>
  <input id="name"><button></button>
  <img src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==">
</body></html>`;

async function serve() {
  let current = GOOD;
  const server = createServer((req, res) => {
    res.writeHead(200, { 'content-type': 'text/html' });
    const pages = {
      '/bad': BAD,
      '/form': FORM,
      '/contrast': CONTRAST,
      '/interactive': INTERACTIVE,
      '/focus': FOCUS,
      '/focus-ok': FOCUS_OK,
      '/popup': POPUP,
    };
    res.end(pages[req.url] ?? current);
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  return {
    url: `http://127.0.0.1:${server.address().port}`,
    setPage: (html) => {
      current = html;
    },
    close: () => new Promise((resolve) => server.close(resolve)),
  };
}

test('browser-qa passes a served page and captures a screenshot', { skip: !browser }, async () => {
  const app = await serve();
  const dir = mkdtempSync(path.join(tmpdir(), 'ks-browser-qa-'));
  try {
    const { stdout } = await execFileAsync(
      process.execPath,
      [
        script,
        '--url',
        app.url,
        '--console',
        '--contrast',
        '--widths',
        '320',
        '--screenshots',
        dir,
        '--json',
      ],
      { encoding: 'utf8', timeout: 60000 },
    );
    const result = JSON.parse(stdout);
    assert.equal(result[0].overflow, false);
    assert.deepEqual(result[0].consoleErrors, []);
    assert.ok(result[0].screenshot);
  } finally {
    await app.close();
    rmSync(dir, { recursive: true, force: true });
  }
});

test('browser-qa fails a served page with console errors', { skip: !browser }, async () => {
  const app = await serve();
  try {
    let failure;
    try {
      await execFileAsync(
        process.execPath,
        [script, '--url', `${app.url}/bad`, '--console', '--widths', '320', '--json'],
        { encoding: 'utf8', timeout: 60000 },
      );
    } catch (error) {
      failure = error;
    }
    assert.ok(failure, 'expected a non-zero exit');
    assert.equal(failure.code, 1);
    const result = JSON.parse(failure.stdout);
    assert.equal(result[0].overflow, true);
    assert.ok(result[0].consoleErrors.includes('boom'));
    const rules = new Set(result[0].issues.map((issue) => issue.rule));
    assert.ok(rules.has('accessible-name'));
    assert.ok(rules.has('image-alt'));
  } finally {
    await app.close();
  }
});

test('browser-qa runs a form flow', { skip: !browser }, async () => {
  const app = await serve();
  const dir = mkdtempSync(path.join(tmpdir(), 'ks-flow-'));
  try {
    const flow = path.join(dir, 'flow.json');
    writeFileSync(
      flow,
      JSON.stringify([
        { fill: '#email', value: 'a@example.com' },
        { fill: '#password', value: 'secret' },
        { click: '#submit' },
        { expectText: 'Welcome' },
      ]),
    );
    const { stdout } = await execFileAsync(
      process.execPath,
      [script, '--url', `${app.url}/form`, '--console', '--flow', flow, '--widths', '320', '--json'],
      { encoding: 'utf8', timeout: 60000 },
    );
    const result = JSON.parse(stdout);
    assert.equal(result[0].flow.ok, true);
    assert.equal(result[0].flow.steps, 4);
  } finally {
    await app.close();
    rmSync(dir, { recursive: true, force: true });
  }
});

test('browser-qa switches tabs in a flow', { skip: !browser }, async () => {
  const app = await serve();
  const dir = mkdtempSync(path.join(tmpdir(), 'ks-flow-tabs-'));
  try {
    const flow = path.join(dir, 'flow.json');
    writeFileSync(
      flow,
      JSON.stringify([
        { openTab: `${app.url}/popup` },
        { switchTab: 1 },
        { expectText: 'Second tab' },
        { closeTab: true },
        { expectText: 'Save' },
      ]),
    );
    const { stdout } = await execFileAsync(
      process.execPath,
      [script, '--url', app.url, '--flow', flow, '--widths', '320', '--json'],
      { encoding: 'utf8', timeout: 60000 },
    );
    const result = JSON.parse(stdout);
    assert.equal(result[0].flow.ok, true, JSON.stringify(result[0].flow));
    assert.equal(result[0].flow.steps, 5);
  } finally {
    await app.close();
    rmSync(dir, { recursive: true, force: true });
  }
});

test('browser-qa hovers and uploads a file', { skip: !browser }, async () => {
  const app = await serve();
  const dir = mkdtempSync(path.join(tmpdir(), 'ks-flow-io-'));
  try {
    const upload = path.join(dir, 'upload.txt');
    writeFileSync(upload, 'hello');
    const flow = path.join(dir, 'flow.json');
    writeFileSync(
      flow,
      JSON.stringify([
        { hover: '#hover' },
        { expectText: 'hovered' },
        { upload: '#file', file: upload },
        { expectText: 'upload.txt' },
      ]),
    );
    const { stdout } = await execFileAsync(
      process.execPath,
      [script, '--url', `${app.url}/interactive`, '--flow', flow, '--widths', '320', '--json'],
      { encoding: 'utf8', timeout: 60000 },
    );
    const result = JSON.parse(stdout);
    assert.equal(result[0].flow.ok, true);
    assert.equal(result[0].flow.steps, 4);
  } finally {
    await app.close();
    rmSync(dir, { recursive: true, force: true });
  }
});

test('browser-qa reports a missing focus indicator', { skip: !browser }, async () => {
  const app = await serve();
  try {
    let failure;
    try {
      await execFileAsync(
        process.execPath,
        [script, '--url', `${app.url}/focus`, '--focus-style', '--widths', '320', '--json'],
        { encoding: 'utf8', timeout: 60000 },
      );
    } catch (error) {
      failure = error;
    }
    assert.ok(failure, 'expected a non-zero exit');
    const result = JSON.parse(failure.stdout);
    assert.equal(result[0].keyboard.ok, false);
    const names = result[0].keyboard.missing.map((item) => item.name);
    assert.ok(names.includes('Bad'));
    assert.ok(!names.includes('Good'));
  } finally {
    await app.close();
  }
});

test('browser-qa accepts a visible focus indicator', { skip: !browser }, async () => {
  const app = await serve();
  try {
    const { stdout } = await execFileAsync(
      process.execPath,
      [script, '--url', `${app.url}/focus-ok`, '--focus-style', '--widths', '320', '--json'],
      { encoding: 'utf8', timeout: 60000 },
    );
    const result = JSON.parse(stdout);
    assert.equal(result[0].keyboard.ok, true);
    assert.deepEqual(result[0].keyboard.missing, []);
  } finally {
    await app.close();
  }
});

test('browser-qa fails a flow with a missing expectation', { skip: !browser }, async () => {
  const app = await serve();
  const dir = mkdtempSync(path.join(tmpdir(), 'ks-flow-bad-'));
  try {
    const flow = path.join(dir, 'flow.json');
    writeFileSync(flow, JSON.stringify([{ click: '#submit' }, { expectText: 'Nope' }]));
    let failure;
    try {
      await execFileAsync(
        process.execPath,
        [script, '--url', `${app.url}/form`, '--flow', flow, '--widths', '320', '--json'],
        { encoding: 'utf8', timeout: 60000 },
      );
    } catch (error) {
      failure = error;
    }
    assert.ok(failure, 'expected a non-zero exit');
    const result = JSON.parse(failure.stdout);
    assert.equal(result[0].flow.ok, false);
    assert.match(result[0].flow.error, /Nope/);
  } finally {
    await app.close();
    rmSync(dir, { recursive: true, force: true });
  }
});

test('browser-qa finds low contrast', { skip: !browser }, async () => {
  const app = await serve();
  try {
    let failure;
    try {
      await execFileAsync(
        process.execPath,
        [script, '--url', `${app.url}/contrast`, '--contrast', '--widths', '320', '--json'],
        { encoding: 'utf8', timeout: 60000 },
      );
    } catch (error) {
      failure = error;
    }
    assert.ok(failure, 'expected a non-zero exit');
    const result = JSON.parse(failure.stdout);
    assert.ok(result[0].issues.some((issue) => issue.rule === 'contrast'));
  } finally {
    await app.close();
  }
});

test('browser-qa walks focusables with Tab', { skip: !browser }, async () => {
  const app = await serve();
  try {
    const { stdout } = await execFileAsync(
      process.execPath,
      [script, '--url', app.url, '--keyboard', '--widths', '320', '--json'],
      { encoding: 'utf8', timeout: 60000 },
    );
    const result = JSON.parse(stdout);
    assert.equal(result[0].keyboard.ok, true);
    assert.ok(result[0].keyboard.focusables >= 2);
    assert.deepEqual(result[0].keyboard.unreached, []);
  } finally {
    await app.close();
  }
});

test('browser-qa diffs screenshots against a baseline', { skip: !browser }, async () => {
  const app = await serve();
  const dir = mkdtempSync(path.join(tmpdir(), 'ks-visual-diff-'));
  try {
    const base = path.join(dir, 'base');
    const current = path.join(dir, 'current');
    await execFileAsync(
      process.execPath,
      [script, '--url', app.url, '--widths', '320', '--screenshots', base, '--json'],
      { encoding: 'utf8', timeout: 60000 },
    );
    app.setPage(BAD);
    let failure;
    try {
      await execFileAsync(
        process.execPath,
        [
          script,
          '--url',
          app.url,
          '--widths',
          '320',
          '--screenshots',
          current,
          '--baseline',
          base,
          '--max-diff',
          '0.001',
          '--json',
        ],
        { encoding: 'utf8', timeout: 60000 },
      );
    } catch (error) {
      failure = error;
    }
    assert.ok(failure, 'expected a visual difference');
    const result = JSON.parse(failure.stdout);
    assert.equal(result[0].diff.ok, false);
    assert.ok(result[0].diff.ratio > 0.001);
  } finally {
    await app.close();
    rmSync(dir, { recursive: true, force: true });
  }
});
