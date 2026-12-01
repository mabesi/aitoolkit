import { createServer } from 'node:http';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { mkdtempSync, rmSync } from 'node:fs';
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

const BAD = `<!doctype html>
<html lang="en"><head><title>Served bad</title>
<script>console.error('boom');</script></head>
<body style="margin:0">
  <div style="width:600px">wide</div>
  <input id="name"><button></button>
  <img src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==">
</body></html>`;

async function serve() {
  const server = createServer((req, res) => {
    res.writeHead(200, { 'content-type': 'text/html' });
    res.end(req.url === '/bad' ? BAD : GOOD);
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  return {
    url: `http://127.0.0.1:${server.address().port}`,
    close: () => new Promise((resolve) => server.close(resolve)),
  };
}

test('browser-qa passes a served page and captures a screenshot', { skip: !browser }, async () => {
  const app = await serve();
  const dir = mkdtempSync(path.join(tmpdir(), 'ak-browser-qa-'));
  try {
    const { stdout } = await execFileAsync(
      process.execPath,
      [script, '--url', app.url, '--console', '--widths', '320', '--screenshots', dir, '--json'],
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
