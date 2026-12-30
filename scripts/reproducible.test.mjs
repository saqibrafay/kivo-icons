import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import { execFile } from 'node:child_process';
const run = promisify(execFile);
const sums = (dir) => fs.readFileSync(path.join(dir, fs.readdirSync(dir).find((f) => f.endsWith('.sha256'))), 'utf8');

test('building again from nothing gives the archives in dist, byte for byte', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kivo-out-'));
  try {
    await run('node', ['scripts/build.mjs', '--fresh', '--out', dir]);
    assert.equal(sums(dir), sums('dist'), 'Run npm run build:assets first if icons changed');
  } finally { fs.rmSync(dir, { recursive: true }); }
});
