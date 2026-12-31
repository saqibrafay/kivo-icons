// Installs the packed React package in an empty project, then bundles one static and one
// animated icon to record sizes and prove that static imports carry no motion code.
import assert from 'node:assert/strict';
import { exec, execSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import { gzipSync } from 'node:zlib';
import { build } from 'esbuild';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kivo-clean-'));
const sh = (cmd, cwd) => execSync(cmd, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
try {
  const [pack] = JSON.parse(sh(`npm pack --json --pack-destination "${dir}"`, 'packages/react'));
  assert.ok(pack.files.some((f) => f.path === 'LICENSE'), 'license is packed');
  assert.ok(pack.files.every((f) => !f.path.startsWith('src/')), 'sources are not packed');
  // Packages built before `npm run build:assets` finished would carry the old motions.
  for (const p of ['packages/react', 'packages/react-native']) {
    const packed = fs.readdirSync(`${p}/dist/generated/motion`).filter((f) => f.endsWith('.js')).length;
    assert.equal(packed, fs.readdirSync('motion').length, `${p} holds every animated icon`);
  }
  fs.writeFileSync(path.join(dir, 'package.json'), '{"private":true,"type":"module"}');
  sh(`npm install --no-audit --no-fund ./${pack.filename} react@19 react-dom@19 typescript @types/react@19`, dir);

  const entries = {
    static: 'import { Wallet } from "@kivo-icons/react"; export const x = <Wallet variant="solid" size={24} />;',
    motion: 'import { Wallet } from "@kivo-icons/react/motion"; export const x = <Wallet animation="card-slide" trigger="hover" duration={700} />;',
    direct: 'import Wallet from "@kivo-icons/react/icons/Wallet"; export const x = <Wallet variant="solid" size={24} />;',
    // Must fail: the solid style has no reviewed motion.
    invalid: 'import { Wallet } from "@kivo-icons/react/motion"; export const x = <Wallet variant="solid" animation="card-slide" />;',
  };
  for (const [k, v] of Object.entries(entries)) fs.writeFileSync(path.join(dir, `${k}.tsx`), v);
  const run = promisify(exec);
  const tsc = (f) => run(`npx tsc --noEmit --strict --skipLibCheck --jsx react-jsx --module esnext --moduleResolution bundler --target es2022 ${f}`, { cwd: dir }).then(() => true, () => false);
  const [valid, invalid] = await Promise.all([tsc('static.tsx motion.tsx direct.tsx'), tsc('invalid.tsx')]);
  assert.ok(valid, 'documented snippets type check');
  assert.ok(!invalid, 'unsupported style and motion pairs are type errors');

  for (const k of ['static', 'direct', 'motion']) {
    const out = await build({ entryPoints: [path.join(dir, `${k}.tsx`)], bundle: true, minify: true, write: false, format: 'esm', jsx: 'automatic', external: ['react', 'react/jsx-runtime'] });
    const code = out.outputFiles[0].text;
    assert.equal(code.includes('prefers-reduced-motion'), k === 'motion', `${k} bundle motion runtime`);
    assert.ok(!code.includes('PrayerMat'), `${k} bundle contains only the imported icon`);
    console.log(`${k.padEnd(7)} ${code.length} bytes, ${gzipSync(code).length} gzipped`);
  }
  console.log('React package check passed');
} finally {
  fs.rmSync(dir, { recursive: true, force: true });
}
