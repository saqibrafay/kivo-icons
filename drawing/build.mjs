// node drawing/build.mjs [--out dir] [ids...]   writes <dir>/<id>/ for the text sets and the action variants, on several cores.
import fs from 'node:fs';
import os from 'node:os';
import { createHash } from 'node:crypto';
import { setSharp } from './shapes.mjs';
import { fork } from 'node:child_process';
import { draw } from './engine.mjs';
import { readSets } from './read-set.mjs';
import { categoryOf } from './categories.mjs';

const args = process.argv.slice(2);
const take = (name) => { const i = args.indexOf(name); return i < 0 ? undefined : args.splice(i, 2)[1]; };
const OUT = take('--out') ?? 'icons', shard = take('--shard');
const sets = readSets('drawing/sets');
const variants = fs.existsSync('drawing/variants.mjs') ? (await import('./variants.mjs')).variants(sets) : {};
const done = JSON.parse(fs.readFileSync('drawing/finished.json', 'utf8'));
const { families } = await import('./families.mjs');
const more = families(sets, new Set([...Object.keys(sets), ...Object.keys(variants), ...done]));
Object.assign(variants, more);
for (const [id, ic] of Object.entries(variants)) ic.category = categoryOf(id, ic.category, ic.base);
for (const [id, ic] of Object.entries(sets)) ic.category = categoryOf(id, ic.category);
// Extra search words, for people who call the same thing something else.
const words = new Map(fs.readFileSync('drawing/synonyms.txt', 'utf8').split(/\r?\n/).filter((l) => l.includes(' : ') && l[0] !== '#').map((l) => { const [id, list] = l.split(' : '); return [id, list.split(',').map((w) => w.trim())]; }));
for (const [id, list] of words) {
  const ic = sets[id] ?? variants[id];
  if (ic) ic.aliases = [...new Set([...ic.aliases, ...list])].filter((a) => a !== id.replaceAll('-', ' '));
  else if (!done.includes(id)) throw new Error(`synonyms.txt: there is no icon called ${id}`);
}
const pascal = (id) => id.split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join('');
const todo = Object.entries({ ...sets, ...variants }).filter(([id]) => !args.length || args.includes(id));

if (!shard) {
  // The first hundred keep their drawings; only the category and search words in their metadata follow the lists.
  for (const id of done) {
    const file = `${OUT}/${id}/meta.json`;
    if (!fs.existsSync(file)) continue;
    const meta = JSON.parse(fs.readFileSync(file, 'utf8')), category = categoryOf(id, meta.category), aliases = [...new Set([...meta.aliases, ...(words.get(id) ?? [])])];
    if (category !== meta.category || aliases.length !== meta.aliases.length) fs.writeFileSync(file, JSON.stringify({ ...meta, category, aliases }, null, 2) + '\n');
  }
  // An icon that is no longer described anywhere goes away with its folder.
  const wanted = new Set([...done, ...Object.keys(sets), ...Object.keys(variants)]);
  if (!args.length && fs.existsSync(OUT)) for (const id of fs.readdirSync(OUT)) if (!wanted.has(id)) { fs.rmSync(`${OUT}/${id}`, { recursive: true }); console.log(`removed ${id}`); }
}
if (!shard && todo.length > 60) {
  const N = Math.min(10, Math.max(1, os.availableParallelism() - 2));
  const codes = await Promise.all(Array.from({ length: N }, (_, i) => new Promise((r) => fork(import.meta.filename, ['--out', OUT, '--shard', `${i}/${N}`, ...args]).on('exit', r))));
  console.log(`${Object.keys(sets).length} drawn, ${Object.keys(variants).length} variants, ${codes.every((c) => c === 0) ? 'no errors' : 'ERRORS above'}`);
  process.exit(codes.every((c) => c === 0) ? 0 : 1);
}
const [at, of] = (shard ?? '0/1').split('/').map(Number), errors = [];
// Versions of one base stay on one core, so its solid shape is worked out once.
const home = new Map();
// Icons whose inputs did not change since the last run are left alone.
const sha = (t) => createHash('sha1').update(t).digest('hex'), engine = sha(['engine', 'shapes'].map((f) => fs.readFileSync(`drawing/${f}.mjs`)).join(''));
const cache = 'node_modules/.cache', mine = `kivo-draw-${sha(OUT).slice(0, 8)}-`, memo = `${cache}/${mine}${at}-${of}.json`;
// All cores' notes are read, because an icon can move to another core when the list changes.
const before = Object.assign({}, ...(fs.existsSync(cache) ? fs.readdirSync(cache) : []).filter((f) => f.startsWith(mine) && f.endsWith('.json')).map((f) => { try { return JSON.parse(fs.readFileSync(`${cache}/${f}`, 'utf8')); } catch { return {}; } })), now = args.length ? { ...before } : {};
const print = (ic, id) => { const look = [false, true].map((v) => { setSharp(v); return [ic.parts(), ic.cut?.badge()]; }); setSharp(false); return sha(JSON.stringify([engine, look, ic.sol?.(), ic.cut?.solidGap, ic.category, ic.aliases, ic.rtl, id])); };
todo.forEach(([id, ic]) => {
  const key = ic.cut ? ic.base : id;
  if (!home.has(key)) home.set(key, home.size % of);
  if (home.get(key) !== at) return;
  try {
    const dir = `${OUT}/${id}`, key = print(ic, id);
    // The note also names what was written, so a file changed by hand or by another run is drawn again.
    const written = () => sha(['rounded.svg', 'sharp.svg', 'solid.svg', 'duotone.svg', 'meta.json'].map((f) => fs.readFileSync(`${dir}/${f}`)).join('\n'));
    if (before[id]?.startsWith(key) && fs.existsSync(`${dir}/meta.json`) && before[id] === `${key} ${written()}`) { now[id] = before[id]; return; }
    const art = draw(ic, ic.cut);
    fs.mkdirSync(dir, { recursive: true });
    for (const [s, svg] of Object.entries(art)) fs.writeFileSync(`${dir}/${s}.svg`, svg);
    fs.writeFileSync(`${dir}/meta.json`, JSON.stringify({ $schema: '../../schema/icon.schema.json', id, component: pascal(id), category: ic.category, aliases: [...new Set(ic.aliases)], rtl: ic.rtl ?? 'none', credits: [{ creatorId: 'claude-opus-5-6', name: 'Claude Opus 5.6', workId: `${id}-v1`, role: 'artwork', source: 'original', license: 'MIT', change: ic.base === 'family' ? 'family' : ic.base ? 'action-variant' : 'large-set' }] }, null, 2) + '\n');
    now[id] = `${key} ${written()}`;
  } catch (e) { errors.push(`${id}: ${e.message ?? e}`); }
});
fs.mkdirSync('node_modules/.cache', { recursive: true });
fs.writeFileSync(`${memo}.tmp`, JSON.stringify(now));
fs.renameSync(`${memo}.tmp`, memo);
if (errors.length) { console.log(errors.join('\n')); process.exitCode = 1; }
