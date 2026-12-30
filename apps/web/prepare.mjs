// Copies the release archives and writes the icon data the site loads, split so each page fetches only what it shows.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
process.chdir(fileURLToPath(new URL('../..', import.meta.url)));
const { loadSource, STYLES } = await import('../../scripts/lib/source.mjs');
const { shapes } = await import('./shapes.mjs');
const { compact } = await import('../../scripts/lib/render.mjs');
const brand = JSON.parse(fs.readFileSync('brand.json', 'utf8'));
const front = JSON.parse(fs.readFileSync('apps/web/src/front.json', 'utf8'));
const { icons, errors } = loadSource();
if (errors.length) throw new Error(errors.join('\n'));
const OUT = 'apps/web/src/generated', PUBLIC = 'apps/web/public';
fs.rmSync(`${PUBLIC}/downloads`, { recursive: true, force: true });
for (const d of [OUT, `${PUBLIC}/downloads`, `${PUBLIC}/art/icon`]) fs.mkdirSync(d, { recursive: true });
const save = (f, data) => { const text = JSON.stringify(data); if (!fs.existsSync(f) || fs.readFileSync(f, 'utf8') !== text) fs.writeFileSync(f, text); };

const zips = Object.fromEntries(['svg', 'svg-fixed-color', 'png', 'android'].map((k) => {
  const f = `${brand.slug}-${brand.version}-${k}.zip`;
  fs.copyFileSync(`dist/${f}`, `${PUBLIC}/downloads/${f}`);
  return [k, { url: `downloads/${f}`, bytes: fs.statSync(`dist/${f}`).size }];
}));

const frames = shapes(icons.map((i) => i.id));
// A tile stands for one symbol, whatever frames it comes in.
const isTile = (i) => frames.get(i.id)?.first ?? true;
const ORDER = JSON.parse(fs.readFileSync('schema/icon.schema.json', 'utf8')).properties.category.enum;
// Icons drawn one by one come before the ones put together from a frame or an action sign.
const isVersion = (i) => ['action-variant', 'family'].includes(i.credits[0].change);
const meta = ({ variants, credits, ...i }) => ({ ...i, credit: credits.map((c) => c.name).join(', '), ...(isVersion({ credits }) && { version: 1 }), ...(frames.has(i.id) && { base: frames.get(i.id).base, shape: frames.get(i.id).shape }) });
const sorted = [...icons].sort((a, b) => ORDER.indexOf(a.category) - ORDER.indexOf(b.category) || isVersion(a) - isVersion(b) || (a.id < b.id ? -1 : 1));
const art = (i, styles) => Object.fromEntries(styles.map((s) => [s, compact(i.variants[s])]));

const drawn = sorted.filter((i) => !isVersion(i));
const wall = Array.from({ length: front.wall }, (_, k) => drawn[Math.floor((k * drawn.length) / front.wall)].id);
const whole = new Set([...front.samples, ...front.shows, ...front.lead, ...icons.filter((i) => i.motions.length).map((i) => i.id)]);
const used = new Set([...whole, ...wall, ...front.shelves.flatMap((s) => s.ids)]);
for (const id of used) if (!icons.some((i) => i.id === id)) throw new Error(`front.json names an unknown icon: ${id}`);
const shown = sorted.filter((i) => used.has(i.id));
save(`${OUT}/site.json`, { ...brand, zips, total: icons.length, categories: ORDER.map((name) => ({ name, count: icons.filter((i) => i.category === name).length })), wall, icons: shown.map(meta), art: Object.fromEntries(shown.map((i) => [i.id, art(i, whole.has(i.id) ? STYLES : ['rounded'])])) });
// The sidebar: categories in groups, each with an icon of its own that is there before any pack arrives.
const groups = Object.entries(JSON.parse(fs.readFileSync('apps/web/src/nav.json', 'utf8')));
const named = groups.flatMap(([, rows]) => Object.keys(rows));
if ([...named].sort().join() !== [...ORDER].sort().join()) throw new Error('nav.json must name every category exactly once');
const byId = new Map(icons.map((i) => [i.id, i]));
const sign = (id) => byId.get(id) ?? (() => { throw new Error(`nav.json names an unknown icon: ${id}`); })();
save(`${OUT}/nav.json`, {
  tiles: icons.filter(isTile).length,
  first: Object.fromEntries([...frames].filter(([, f]) => f.first).map(([id, f]) => [f.base, id])),
  groups: groups.map(([name, rows]) => ({ name, rows: Object.entries(rows).map(([c, id]) => ({ name: c, count: icons.filter((i) => i.category === c && isTile(i)).length, icon: { id, component: sign(id).component, rtl: sign(id).rtl } })) })),
  art: Object.fromEntries(groups.flatMap(([, rows]) => Object.values(rows)).map((id) => [id, art(sign(id), ['rounded'])])),
});
// Drawings travel in packs: pack 0 opens the library with the first rows of every category, the rest hold 100 icons each.
const FIRST = 24, PACK = 100, packs = [[]], packOf = new Map();
for (const c of ORDER) sorted.filter((i) => i.category === c && isTile(i)).forEach((i, k) => {
  if (k >= FIRST && (k - FIRST) % PACK === 0) packs.push([]);
  const at = k < FIRST ? 0 : packs.length - 1;
  packs[at].push(i); packOf.set(i.id, at);
});
// The other shapes of a tile appear when it is opened or searched for.
sorted.filter((i) => !isTile(i)).forEach((i, k) => { if (k % PACK === 0) packs.push([]); packs.at(-1).push(i); packOf.set(i.id, packs.length - 1); });
save(`${OUT}/index.json`, sorted.map((i) => ({ ...meta(i), pack: packOf.get(i.id) })));
for (const s of STYLES) {
  fs.rmSync(`${PUBLIC}/art/${s}.json`, { force: true });
  fs.mkdirSync(`${PUBLIC}/art/${s}`, { recursive: true });
  const kept = new Set(packs.map((_, n) => `${n}.json`));
  for (const f of fs.readdirSync(`${PUBLIC}/art/${s}`)) if (!kept.has(f)) fs.rmSync(`${PUBLIC}/art/${s}/${f}`);
  packs.forEach((list, n) => save(`${PUBLIC}/art/${s}/${n}.json`, Object.fromEntries(list.map((i) => [i.id, compact(i.variants[s])]))));
}
const keep = new Set(icons.map((i) => `${i.id}.json`));
for (const f of fs.readdirSync(`${PUBLIC}/art/icon`)) if (!keep.has(f)) fs.rmSync(`${PUBLIC}/art/icon/${f}`);
for (const i of icons) save(`${PUBLIC}/art/icon/${i.id}.json`, art(i, STYLES));

// Same mark, with a lighter pink so it stays visible on dark browser tabs.
fs.writeFileSync(`${PUBLIC}/favicon.svg`, fs.readFileSync('brand/mark.svg', 'utf8').replace(/(<svg[^>]*>)/, '$1<style>@media (prefers-color-scheme: dark) { path { fill: #ffa9bf } }</style>'));
fs.copyFileSync('brand/avatar.png', `${PUBLIC}/app-icon.png`);
// Plain text pages linked from the footer.
fs.copyFileSync('LICENSE', `${PUBLIC}/license.txt`);
fs.writeFileSync(`${PUBLIC}/changelog.txt`, fs.readFileSync('CHANGELOG.md', 'utf8').replaceAll('`', '').replace(/^#+ /gm, ''));
fs.writeFileSync(`${PUBLIC}/font-licenses.txt`, ['@fontsource-variable/dm-sans', '@fontsource/dm-mono'].map((f) => fs.readFileSync(`node_modules/${f}/LICENSE`, 'utf8')).join('\n\n'));
