// icons/ + motion/  ->  dist/ (portable assets, catalog, ZIPs, checksums) and generated package sources.
import fs from 'node:fs';
import { availableParallelism } from 'node:os';
import path from 'node:path';
import { createHash } from 'node:crypto';
import Ajv from 'ajv/dist/2020.js';
import { loadSource, STYLES } from './lib/source.mjs';
import { compact, toSvg, toVectorDrawable } from './lib/render.mjs';
import sharp from 'sharp';
import { inWorker } from './lib/worker.mjs';

const brand = JSON.parse(fs.readFileSync('brand.json', 'utf8'));
const { icons, errors } = loadSource();
if (errors.length) { console.error(errors.map((e) => `error  ${e}`).join('\n')); process.exit(1); }
console.log(`Checked ${icons.length} concepts, ${icons.length * STYLES.length} drawings, ${icons.reduce((n, i) => n + i.motions.length, 0)} motions`);
if (process.argv.includes('--check')) process.exit(0);

// --out writes only the archives elsewhere, so checks can run side by side.
const outArg = process.argv.indexOf('--out');
const OUT = outArg > 0 ? process.argv[outArg + 1] : 'dist';
const FG = { light: '#251d20', dark: '#fbf5f7' };
const PNG = [24, 48, 72];
const files = {}, pngs = [];
/** Runs a job for every item, a fixed number at a time. */
const pool = async (list, size, job) => { let n = 0; await Promise.all(Array.from({ length: size }, async () => { while (n < list.length) await job(list[n++]); })); };
const sha = (b) => createHash('sha256').update(b).digest('hex');
const put = (p, data) => { files[p] = Buffer.from(data); };
const androidName = (id, s) => `${brand.assetPrefix}_${id.replaceAll('-', '_')}${s === 'rounded' ? '' : `_${s}`}`;

const catalog = { schemaVersion: brand.schemaVersion, version: brand.version, license: 'MIT', styles: STYLES, pngSizes: PNG, pngColor: FG.light, icons: [] };
for (const icon of icons) {
  const variants = {};
  for (const s of STYLES) {
    const v = { svg: `svg/${s}/${icon.id}.svg`, svgOnLight: `svg-on-light/${s}/${icon.id}.svg`, svgOnDark: `svg-on-dark/${s}/${icon.id}.svg`, png: {}, android: `android/drawable/${androidName(icon.id, s)}.xml` };
    put(v.svg, toSvg(icon.variants[s], s));
    put(v.svgOnLight, toSvg(icon.variants[s], s, { color: FG.light }));
    put(v.svgOnDark, toSvg(icon.variants[s], s, { color: FG.dark }));
    put(v.android, toVectorDrawable(icon.variants[s], s, { mirrored: icon.rtl === 'mirror' }));
    for (const size of PNG) {
      v.png[size] = `png/${s}/${size}/${icon.id}.png`;
      pngs.push([v.png[size], toSvg(icon.variants[s], s, { color: FG.light, size })]);
    }
    variants[s] = v;
  }
  const { variants: _, motions, ...meta } = icon;
  catalog.icons.push({ ...meta, width: 24, height: 24, variants, motions: motions.map((m) => { put(`motion/${icon.id}/${m.id}.json`, JSON.stringify(m, null, 2) + '\n'); return { id: m.id, name: m.name, duration: m.duration, styles: m.styles, data: `motion/${icon.id}/${m.id}.json` }; }) });
}
const step = (name) => process.env.KIVO_TIMES && console.log(`${(performance.now() / 1000).toFixed(1)} s  ${name}`);
step('drawn');
// Drawing 30,000 PNGs is the slow part, so unchanged ones come from the last build. --fresh draws them all again.
const CACHE = 'node_modules/.cache/kivo-png.json';
const keyOf = (svg) => sha(`${sharp.versions.sharp ?? sharp.versions.vips} ${svg}`);
const known = !process.argv.includes('--fresh') && fs.existsSync(CACHE) ? JSON.parse(fs.readFileSync(CACHE, 'utf8')) : {};
const wanted = pngs.map(([p, svg]) => [p, svg, keyOf(svg)]);
for (const [p, , key] of wanted) if (known[key]) put(p, Buffer.from(known[key], 'base64'));
const todo = wanted.filter(([p]) => !files[p]);
const CORES = Math.min(4, availableParallelism());
for (const done of await Promise.all(Array.from({ length: CORES }, (_, k) => inWorker('png', todo.filter((_, i) => i % CORES === k))))) for (const [p, data] of done) put(p, data);
if (todo.length && !process.argv.includes('--fresh')) { fs.mkdirSync(path.dirname(CACHE), { recursive: true }); fs.writeFileSync(CACHE, JSON.stringify(Object.fromEntries(wanted.map(([p, , key]) => [key, files[p].toString('base64')])))); }
step('PNGs');
const ajv = new Ajv();
const schema = JSON.parse(fs.readFileSync('schema/catalog.schema.json', 'utf8'));
if (!ajv.validate(schema, catalog)) throw new Error(ajv.errorsText());
// One icon per line keeps a large catalog readable and small.
const { icons: listed, ...about } = catalog;
put('catalog.json', `${JSON.stringify(about, null, 2).slice(0, -2)},\n  "icons": [\n    ${listed.map((i) => JSON.stringify(i)).join(',\n    ')}\n  ]\n}\n`);
for (const f of fs.readdirSync('schema')) put(`schema/${f}`, fs.readFileSync(`schema/${f}`));
put('LICENSE', fs.readFileSync('LICENSE'));
put('CREDITS.md', `# Credits\n\n${icons.map((i) => `- **${i.id}**: ${i.credits.map((c) => `${c.name} (${c.role}, ${c.license})`).join(', ')}`).join('\n')}\n`);
put('README.md', `# ${brand.name} ${brand.version}\n\n- \`svg/\` inherits \`currentColor\`; paste inline. Duotone also reads \`--kivo-secondary\`.\n- \`svg-on-light/\` and \`svg-on-dark/\` have fixed colors for image tags.\n- \`png/\` is transparent at 24, 48 and 72 px with ${FG.light} baked in.\n- \`android/drawable/\` holds 24 dp VectorDrawables. Copy them into \`res/drawable\`.\n- \`motion/\` is the playback metadata used by the optional web and React Native packages.\n- The archives hold one format each and unpack into this same folder.\n- \`catalog.json\` lists every ID, alias and path.\n\nMIT licensed. No network access needed.\n`);
for (const i of catalog.icons) for (const v of Object.values(i.variants)) for (const p of [v.svg, v.svgOnLight, v.svgOnDark, v.android, ...Object.values(v.png)]) if (!files[p]) throw new Error(`catalog points at missing ${p}`);

const base = `${brand.slug}-${brand.version}`;
if (OUT === 'dist') fs.rmSync(`${OUT}/${base}`, { recursive: true, force: true });
const only = { svg: /^(svg|motion)\//, 'svg-fixed-color': /^svg-on-/, png: /^png\//, android: /^android\// };
const archives = await Promise.all(Object.entries(only).map(async ([kind, own]) => {
  const pick = Object.fromEntries(Object.entries(files).filter(([f]) => own.test(f) || !Object.values(only).some((o) => o.test(f))));
  pick['checksums.txt'] = Buffer.from(Object.keys(pick).sort().map((f) => `${sha(pick[f])}  ${f}`).join('\n') + '\n');
  return [`${base}-${kind}.zip`, Buffer.from(await inWorker('zip', { base, files: pick }))];
}));
step('archives');
fs.mkdirSync(OUT, { recursive: true });
for (const [f, data] of archives) fs.writeFileSync(`${OUT}/${f}`, data);
fs.writeFileSync(`${OUT}/${base}.sha256`, archives.map(([f, data]) => `${sha(data)}  ${f}\n`).join(''));

if (OUT !== 'dist') process.exit(0);

// Tens of thousands of loose files are slow to write, so only the icons the examples use are unpacked here.
const SAMPLES = /(^|[/_])(bell|wallet|heart)(_(sharp|solid|duotone))?\.\w+$/;
const names = Object.keys(files).filter((f) => !/^(svg|png|android)/.test(f) || SAMPLES.test(f));
for (const d of new Set(names.map((f) => path.dirname(`${OUT}/${base}/${f}`)))) fs.mkdirSync(d, { recursive: true });
await pool(names, 32, (f) => fs.promises.writeFile(`${OUT}/${base}/${f}`, files[f]));

// ---- package sources -------------------------------------------------------------------------
const note = '// Generated by scripts/build.mjs. Edit icons/ or motion/ instead.\n';
/** Writes a file only when its content changed, which also keeps later compile steps quick. */
const save = async (f, text) => { if (await fs.promises.readFile(f, 'utf8').catch(() => null) !== text) await fs.promises.writeFile(f, text); };
for (const pkg of ['packages/react', 'packages/react-native']) {
  const g = `${pkg}/src/generated`;
  fs.mkdirSync(`${g}/icons`, { recursive: true });
  fs.mkdirSync(`${g}/motion`, { recursive: true });
  const moving = icons.filter((i) => i.motions.length);
  for (const [dir, list] of [['icons', icons], ['motion', moving]]) { const keep = new Set(list.map((i) => `${i.component}.ts`)); for (const f of fs.readdirSync(`${g}/${dir}`)) if (!keep.has(f)) fs.rmSync(`${g}/${dir}/${f}`); }
  await pool(icons, 32, (i) => save(`${g}/icons/${i.component}.ts`, `${note}import { createIcon } from '../../create-icon.js';\nimport type { IconData } from '../../types.js';\n\nexport const data: IconData = ${JSON.stringify({ name: i.component, mirror: i.rtl === 'mirror', variants: Object.fromEntries(STYLES.map((s) => [s, compact(i.variants[s])])) })};\nexport const ${i.component} = /* @__PURE__ */ createIcon(data);\nexport default ${i.component};\n`));
  for (const i of moving) {
    const ms = Object.fromEntries(i.motions.map((m) => [m.id, { duration: m.duration, parts: m.parts, overrides: m.overrides ?? {} }]));
    const styles = i.motions[0].styles.map((s) => `'${s}'`).join(' | ');
    await save(`${g}/motion/${i.component}.ts`, `${note}import { createMotionIcon } from '../../create-motion-icon.js';\nimport type { MotionData } from '../../types.js';\nimport { data } from '../icons/${i.component}.js';\n\nconst motions: Record<${i.motions.map((m) => `'${m.id}'`).join(' | ')}, MotionData> = ${JSON.stringify(ms)};\nexport const ${i.component} = /* @__PURE__ */ createMotionIcon<${i.motions.map((m) => `'${m.id}'`).join(' | ')}, ${styles}>(data, motions);\n`);
  }
  await save(`${g}/index.ts`, note + icons.map((i) => `export { ${i.component} } from './icons/${i.component}.js';`).join('\n') + '\n');
  await save(`${g}/motion.ts`, note + moving.map((i) => `export { ${i.component} } from './motion/${i.component}.js';`).join('\n') + '\n');
  fs.copyFileSync('LICENSE', `${pkg}/LICENSE`);
}
fs.copyFileSync('runtime/sample.js', 'packages/react-native/src/generated/sample.js');
console.log(`Wrote ${Object.keys(files).length} files into ${archives.map(([f, d]) => `${f} (${(d.length / 1048576).toFixed(1)} MB)`).join(', ')}`);
