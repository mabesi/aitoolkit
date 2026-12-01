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
    const pages = { '/bad': BAD, '/form': FORM, '/contrast': CONTRAST };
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
  const dir = mkdtempSync(path.join(tmpdir(), 'ak-browser-qa-'));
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
  const dir = mkdtempSync(path.join(tmpdir(), 'ak-flow-'));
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

test('browser-qa fails a flow with a missing expectation', { skip: !browser }, async () => {
  const app = await serve();
  const dir = mkdtempSync(path.join(tmpdir(), 'ak-flow-bad-'));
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
  const dir = mkdtempSync(path.join(tmpdir(), 'ak-visual-diff-'));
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
