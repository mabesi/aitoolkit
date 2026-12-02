import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';
import assert from 'node:assert/strict';

import { findBrowser } from '../templates/scripts/ui-audit.mjs';

const script = path.resolve('templates/scripts/ui-audit.mjs');
const browser = findBrowser();

const GOOD = `<!doctype html>
<html lang="en"><head><title>Good page</title></head>
<body style="margin:0">
  <label for="name">Name</label>
  <input id="name">
  <button>Save</button>
  <img src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==" alt="logo">
</body></html>`;

const BAD = `<!doctype html>
<html lang="en"><head><title>Bad page</title></head>
<body style="margin:0">
  <div style="width:600px">wide</div>
  <input id="name">
  <button></button>
  <img src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==">
</body></html>`;

test('ui-audit passes a clean page', { skip: !browser }, () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'atk-ui-good-'));
  try {
    const file = path.join(dir, 'good.html');
    writeFileSync(file, GOOD);
    const run = spawnSync(process.execPath, [script, file, '--widths', '320', '--json'], {
      encoding: 'utf8',
      timeout: 60000,
    });
    assert.equal(run.status, 0, run.stderr || run.stdout);
    const result = JSON.parse(run.stdout);
    assert.equal(result[0].overflow, false);
    assert.equal(result[0].issues.length, 0);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('ui-audit finds overflow, missing names, labels, and alt', { skip: !browser }, () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'atk-ui-bad-'));
  try {
    const file = path.join(dir, 'bad.html');
    writeFileSync(file, BAD);
    const run = spawnSync(process.execPath, [script, file, '--widths', '320', '--json'], {
      encoding: 'utf8',
      timeout: 60000,
    });
    assert.equal(run.status, 1, run.stderr || run.stdout);
    const result = JSON.parse(run.stdout);
    assert.equal(result[0].overflow, true);
    const rules = new Set(result[0].issues.map((issue) => issue.rule));
    assert.ok(rules.has('accessible-name'));
    assert.ok(rules.has('form-label'));
    assert.ok(rules.has('image-alt'));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
