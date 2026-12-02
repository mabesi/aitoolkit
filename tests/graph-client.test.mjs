import { spawnSync } from 'node:child_process';
import {
  mkdirSync,
  mkdtempSync,
  rmSync,
  statSync,
  utimesSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';
import assert from 'node:assert/strict';

const script = path.resolve('templates/scripts/graph-client.mjs');

function fixture() {
  const dir = mkdtempSync(path.join(tmpdir(), 'atk-graph-'));
  writeFileSync(path.join(dir, 'math.js'), 'export function add(a, b) { return a + b; }\n');
  writeFileSync(
    path.join(dir, 'app.js'),
    'import { add } from "./math.js";\nconst zzz = add(1, 2);\n',
  );
  mkdirSync(path.join(dir, 'graphify-out'), { recursive: true });
  const mtime = (file) => statSync(path.join(dir, file)).mtimeMs / 1000;
  writeFileSync(
    path.join(dir, 'graphify-out/graph.json'),
    JSON.stringify({
      directed: false,
      nodes: [
        { id: 'math_add', label: 'add()', source_file: 'math.js', source_location: 'L1', community_name: 'math.js' },
        { id: 'math', label: 'math.js', source_file: 'math.js', source_location: 'L1', community_name: 'math.js' },
        { id: 'app', label: 'app.js', source_file: 'app.js', source_location: 'L1', community_name: 'app.js' },
      ],
      links: [
        { source: 'math', target: 'math_add', relation: 'contains' },
        { source: 'app', target: 'math_add', relation: 'imports' },
      ],
    }),
  );
  writeFileSync(
    path.join(dir, 'graphify-out/manifest.json'),
    JSON.stringify({
      'math.js': { mtime: mtime('math.js') },
      'app.js': { mtime: mtime('app.js') },
    }),
  );
  return dir;
}

function run(dir, args) {
  return spawnSync(process.execPath, [script, ...args, '--root', dir], {
    encoding: 'utf8',
    timeout: 30000,
  });
}

test('graph status reports counts and freshness', () => {
  const dir = fixture();
  try {
    const runStatus = run(dir, ['status', '--json']);
    assert.equal(runStatus.status, 0, runStatus.stderr);
    const result = JSON.parse(runStatus.stdout);
    assert.equal(result.exists, true);
    assert.equal(result.fresh, true);
    assert.equal(result.nodes, 3);
    assert.equal(result.links, 2);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('graph query finds a node and its neighbors', () => {
  const dir = fixture();
  try {
    const result = run(dir, ['query', 'add', '--json']);
    assert.equal(result.status, 0, result.stderr);
    const data = JSON.parse(result.stdout);
    assert.ok(data.matches.some((node) => node.label === 'add()'));
    const add = data.matches.find((node) => node.label === 'add()');
    assert.ok(add.neighbors.some((near) => near.relation === 'imports'));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('graph query falls back to grep when no node matches', () => {
  const dir = fixture();
  try {
    const result = run(dir, ['query', 'zzz', '--json']);
    assert.equal(result.status, 0, result.stderr);
    const data = JSON.parse(result.stdout);
    assert.equal(data.matches.length, 0);
    assert.ok(data.fallback.lines.some((line) => line.includes('zzz')));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('graph status detects a stale indexed file', () => {
  const dir = fixture();
  try {
    const future = new Date(Date.now() + 60_000);
    utimesSync(path.join(dir, 'math.js'), future, future);
    const result = run(dir, ['status', '--json']);
    const data = JSON.parse(result.stdout);
    assert.equal(data.fresh, false);
    assert.ok(data.stale.includes('math.js'));
    const strict = run(dir, ['status', '--strict']);
    assert.equal(strict.status, 1);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('cli graph command runs the installed graph client', () => {
  const dir = fixture();
  try {
    const cli = path.resolve('bin/cli.mjs');
    const init = spawnSync(process.execPath, [cli, 'init', '--target', 'opencode'], {
      cwd: dir,
      encoding: 'utf8',
    });
    assert.equal(init.status, 0, init.stderr);
    const result = spawnSync(process.execPath, [cli, 'graph', 'status', '--json'], {
      cwd: dir,
      encoding: 'utf8',
    });
    assert.equal(result.status, 0, result.stderr);
    const data = JSON.parse(result.stdout);
    assert.equal(data.nodes, 3);
    assert.equal(data.fresh, true);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('graph explain prints connections', () => {
  const dir = fixture();
  try {
    const result = run(dir, ['explain', 'add()', '--json']);
    assert.equal(result.status, 0, result.stderr);
    const data = JSON.parse(result.stdout);
    assert.equal(data.node.id, 'math_add');
    assert.ok(data.neighbors.some((near) => near.relation === 'contains'));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
