// Reads and validates the reviewed source files. Everything generated starts here.
import fs from 'node:fs';
import path from 'node:path';
import Ajv from 'ajv/dist/2020.js';
import { EASINGS } from '../../runtime/sample.js';

export const STYLES = ['rounded', 'sharp', 'solid', 'duotone'];
export const ROOT = {
  rounded: { fill: 'none', stroke: 'currentColor', 'stroke-width': '1.5', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' },
  sharp: { fill: 'none', stroke: 'currentColor', 'stroke-width': '1.5', 'stroke-linecap': 'square', 'stroke-linejoin': 'miter' },
  solid: { fill: 'currentColor', stroke: 'none' },
  duotone: { fill: 'none', stroke: 'currentColor', 'stroke-width': '1.5', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' },
};
const PATH_ATTRS = {
  d: /^[Mm][MmZzLlHhVvCcSsQqTtAa0-9 .,\-]*$/,
  fill: /^(none|currentColor)$/,
  stroke: /^(none|currentColor)$/,
  'stroke-width': /^\d+(\.\d+)?$/,
  'stroke-linecap': /^(round|square|butt)$/,
  'stroke-linejoin': /^(round|miter|bevel)$/,
  'fill-rule': /^evenodd$/,
  'fill-opacity': /^0?\.\d+$/,
  'data-tone': /^secondary$/,
};
const attrsOf = (s) => {
  const out = {};
  const rest = s.replace(/([\w:-]+)="([^"]*)"/g, (_, k, v) => { if (k in out) throw new Error(`duplicate attribute ${k}`); out[k] = v; return ''; });
  if (rest.replace(/[\s/]/g, '')) throw new Error(`unexpected markup "${rest.trim()}"`);
  return out;
};

/** Strict SVG reader: svg > g[id] > path only. Scripts, links, styles and external references cannot pass. */
export function parseSvg(text, style) {
  const tokens = text.match(/<[^>]*>|[^<]+/g) ?? [];
  const parts = [];
  let state = 'start', part = null;
  for (const tok of tokens) {
    if (!tok.startsWith('<')) { if (tok.trim()) throw new Error('text content is not allowed'); continue; }
    const [, close, tag, body] = tok.match(/^<(\/?)([\w:-]+)([^>]*)>$/) ?? [];
    if (!tag) throw new Error(`markup not allowed: ${tok}`);
    if (tag === 'svg' && !close && state === 'start') {
      const a = attrsOf(body);
      const want = { xmlns: 'http://www.w3.org/2000/svg', width: '24', height: '24', viewBox: '0 0 24 24', ...ROOT[style] };
      for (const k of new Set([...Object.keys(a), ...Object.keys(want)])) if (a[k] !== want[k]) throw new Error(`svg ${k} must be ${want[k] ?? 'absent'}, found ${a[k] ?? 'nothing'}`);
      state = 'svg';
    } else if (tag === 'g' && !close && state === 'svg') {
      const a = attrsOf(body);
      if (Object.keys(a).join() !== 'id' || !/^[a-z][a-z0-9-]*$/.test(a.id)) throw new Error('each <g> needs exactly one kebab-case id');
      if (parts.some((p) => p.id === a.id)) throw new Error(`duplicate part ${a.id}`);
      parts.push((part = { id: a.id, paths: [] }));
      state = 'g';
    } else if (tag === 'path' && !close && state === 'g' && body.trim().endsWith('/')) {
      const a = attrsOf(body);
      for (const [k, v] of Object.entries(a)) if (!PATH_ATTRS[k]?.test(v)) throw new Error(`path attribute not allowed: ${k}="${v}"`);
      if (!a.d) throw new Error('path has no d');
      part.paths.push(a);
    } else if (tag === 'g' && close && state === 'g') {
      if (!part.paths.length) throw new Error(`part ${part.id} is empty`);
      state = 'svg';
    } else if (tag === 'svg' && close && state === 'svg') state = 'end';
    else throw new Error(`<${close}${tag}> is not allowed here`);
  }
  if (state !== 'end' || !parts.length) throw new Error('incomplete SVG');
  return parts;
}

const json = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
// Official signs whose rules forbid decoration: their duotone is the plain sign, the same as rounded.
const NO_TINT = new Set(['dirham']);
export function loadSource(root = '.') {
  const at = (...p) => path.join(root, ...p);
  const ajv = new Ajv({ allErrors: true });
  const checkIcon = ajv.compile(json(at('schema/icon.schema.json')));
  const checkMotion = ajv.compile(json(at('schema/motion.schema.json')));
  const errors = [], icons = [], seen = new Map(), art = new Map();
  for (const id of fs.readdirSync(at('icons')).sort()) {
    const fail = (m) => errors.push(`icons/${id}: ${m}`);
    let meta;
    try { meta = json(at('icons', id, 'meta.json')); } catch { fail('meta.json is missing or invalid'); continue; }
    if (!checkIcon(meta)) fail(ajv.errorsText(checkIcon.errors));
    if (meta.id !== id) fail(`id "${meta.id}" does not match its folder`);
    if (seen.has(meta.component)) fail(`component ${meta.component} already used by ${seen.get(meta.component)}`);
    seen.set(meta.component, id);
    const variants = {};
    for (const style of STYLES) {
      const plain = style === 'duotone' && NO_TINT.has(id);
      try {
        const text = fs.readFileSync(at('icons', id, `${style}.svg`), 'utf8');
        variants[style] = parseSvg(text, style);
        if (art.has(text) && !(plain && art.get(text) === `${id}/rounded`)) fail(`${style} is identical to ${art.get(text)}`);
        art.set(text, `${id}/${style}`);
        if ((style === 'duotone' && !plain) !== variants[style].some((p) => p.paths.some((q) => q['data-tone']))) fail(`${style}: only duotone, and always duotone, has a secondary tone`);
      } catch (e) { fail(`${style}.svg: ${e.code === 'ENOENT' ? 'missing' : e.message}`); }
    }
    delete meta.$schema;
    icons.push({ ...meta, variants, motions: [] });
  }
  for (const dir of fs.existsSync(at('motion')) ? fs.readdirSync(at('motion')).sort() : []) for (const file of fs.readdirSync(at('motion', dir)).sort()) {
    const fail = (e) => errors.push(`motion/${dir}/${file}: ${e}`);
    const m = json(at('motion', dir, file));
    if (!checkMotion(m)) { fail(ajv.errorsText(checkMotion.errors)); continue; }
    const icon = icons.find((i) => i.id === m.icon);
    if (!icon || m.icon !== dir) { fail(`unknown icon ${m.icon}`); continue; }
    if (`${m.id}.json` !== file) fail('id does not match file name');
    const partIds = new Set();
    for (const t of m.parts) {
      if (partIds.has(t.part)) fail(`part ${t.part} is animated twice`);
      partIds.add(t.part);
      for (const s of m.styles) if (!icon.variants[s]?.some((p) => p.id === t.part)) fail(`part ${t.part} does not exist in ${s}`);
      const k = t.keyframes, rest = t.property === 'scale' ? 1 : 0;
      if (k[0].at !== 0 || k.at(-1).at !== 1) fail(`${t.part}: keyframes must span 0 to 1`);
      if (k.some((x, i) => i && x.at <= k[i - 1].at)) fail(`${t.part}: keyframes must be in order`);
      // A whole turn ends where it began.
      const end = t.property === 'rotate' ? k.at(-1).value % 360 : k.at(-1).value;
      if (k[0].value !== rest || end !== rest) fail(`${t.part}: must start and end at rest`);
      t.curve = EASINGS[t.ease];
    }
    for (const [s, o] of Object.entries(m.overrides ?? {})) for (const [p, v] of Object.entries(o)) {
      if (!icon.variants[s]?.some((x) => x.id === p)) fail(`override part ${p} does not exist in ${s}`);
      for (const d of [...v.paths, ...(v.clip ? [v.clip] : [])]) if (!PATH_ATTRS.d.test(d)) fail(`override path for ${p} is invalid`);
    }
    delete m.$schema;
    icon.motions.push(m);
  }
  return { icons, errors };
}
