import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { loadSource, parseSvg, STYLES } from './lib/source.mjs';

const bell = fs.readFileSync('icons/bell/rounded.svg', 'utf8');
const sandbox = (edit) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kivo-'));
  // The rules are the same for every icon, so a copy with a few of them is enough.
  for (const d of ['motion', 'schema', ...['home', ...fs.readdirSync('motion')].map((i) => `icons/${i}`)]) fs.cpSync(d, path.join(dir, d), { recursive: true });
  edit(dir);
  const { errors } = loadSource(dir);
  fs.rmSync(dir, { recursive: true });
  return errors.join('\n');
};

const { icons, errors } = loadSource();
test('at least 6,000 concepts in four styles, 65 motions, and no empty category', () => {
  assert.deepEqual(errors, []);
  assert.ok(icons.length >= 6000, `${icons.length} concepts`);
  assert.equal(icons.flatMap((i) => i.motions).length, 65);
  const { enum: categories } = JSON.parse(fs.readFileSync('schema/icon.schema.json', 'utf8')).properties.category;
  for (const c of categories) assert.ok(icons.some((i) => i.category === c), `${c} is empty`);
  for (const i of icons) assert.deepEqual(Object.keys(i.variants), STYLES);
});
// Component files are named PineCone.ts and Pinecone.ts: Windows and macOS cannot keep both.
const clashes = (ids) => { const seen = new Map(); return ids.filter((id) => { const k = id.replaceAll('-', ''), old = seen.has(k); seen.set(k, id); return old; }); };
test('both npm pages list every motion', () => {
  const rows = fs.readdirSync('motion').map((id) => `${JSON.parse(fs.readFileSync(`icons/${id}/meta.json`, 'utf8')).component} | \`${fs.readdirSync(`motion/${id}`)[0].replace('.json', '')}\``);
  for (const p of ['react', 'react-native']) {
    const page = fs.readFileSync(`packages/${p}/README.md`, 'utf8');
    assert.deepEqual(rows.filter((r) => !page.includes(`| ${r} |`)), [], p);
  }
});
test('no two names differ only by a hyphen', () => {
  assert.deepEqual(clashes(['pine-cone', 'home', 'pinecone']), ['pinecone']);
  assert.deepEqual(clashes(icons.map((i) => i.id)), []);
});
test('the first 100 concepts are all still here', () => {
  const ids = new Set(icons.map((i) => i.id));
  assert.deepEqual(JSON.parse(fs.readFileSync('drawing/finished.json', 'utf8')).filter((id) => !ids.has(id)), []);
});
test('subjects the owner ruled out stay out', () => {
  const words = /jew(?!el)|judai|hebrew|star of david|menorah|hanuk|chanuk|torah|synagog|dreidel|shofar|kippah|yarmulke|mezuz|kiddush|matzah|rabbi(?!t)|illuminati|all.seeing|eye of (providence|horus)|one eye|hamsa|evil eye|freemason/i;
  assert.deepEqual(icons.filter((i) => words.test([i.id.replaceAll('-', ' '), i.component, ...i.aliases].join('|'))).map((i) => i.id), []);
  const framed = /^(iris-recognition|(circle|square|shield|padlock|search|mind|house|scan|cloud|monitor|bubble|file|folder|comment|browser)-(eye|view))$/;
  assert.deepEqual(icons.filter((i) => framed.test(i.id)).map((i) => i.id), [], 'an eye centred in a frame');
});
test('unsafe or unexpected SVG is rejected', () => {
  for (const bad of [
    bell.replace('</svg>', '<script>alert(1)</script></svg>'),
    bell.replace('<g id="clapper">', '<g id="clapper" onload="x()">'),
    bell.replace('<path ', '<path style="fill:url(https://example.com/x)" '),
    bell.replace('</svg>', '<image href="https://example.com/a.png"/></svg>'),
    bell.replace('0 0 24 24', '0 0 32 32'),
    bell.replace('<svg', '<!DOCTYPE svg [<!ENTITY x "y">]><svg'),
  ]) assert.throws(() => parseSvg(bad, 'rounded'));
});
test('a missing style is reported', () => assert.match(sandbox((d) => fs.rmSync(path.join(d, 'icons/home/solid.svg'))), /home: solid\.svg: missing/));
test('a duplicate component name is reported', () => assert.match(sandbox((d) => { const f = path.join(d, 'icons/home/meta.json'); fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replace('"Home"', '"Bell"')); }), /Bell already used/));
test('a motion that names an unknown part is reported', () => assert.match(sandbox((d) => { const f = path.join(d, 'motion/bell/ring.json'); fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replace('"clapper"', '"clapperr"')); }), /clapperr does not exist/));
test('a motion that does not return to rest is reported', () => assert.match(sandbox((d) => { const f = path.join(d, 'motion/heart/beat.json'); const m = JSON.parse(fs.readFileSync(f)); m.parts[0].keyframes.at(-1).value = 1.1; fs.writeFileSync(f, JSON.stringify(m)); }), /end at rest/));
