// Reads the plain-text drawing sets in drawing/sets/.
//   # Category
//   id = alias, alias : item ; item ; item
// item = kind[2|*n] shape     2 adds a mirrored copy, *n repeats it n times around the center
// shape = r x y w h [r]  rectangle | c x y r  circle | e x y rx ry  ellipse
//       | p r x y ...  closed polygon with corner radius r | s r x y ...  the same, from its right half only (top to bottom)
//       | o r x y ...  open line with corner radius r | st x y R r n  star | M...  raw path data
import fs from 'node:fs';
import { C, P, Po, R, n, S } from './shapes.mjs';
import { mirror, rotate } from './engine.mjs';
export { mirror, rotate };

const pairs = (a) => a.reduce((o, v, i) => (i % 2 ? o.at(-1).push(v) : o.push([v]), o), []);
export const star = (x, y, a, b, k, turn = 0) => Array.from({ length: k * 2 }, (_, i) => { const t = ((i / (k * 2)) * 360 - 90 + turn) * Math.PI / 180, q = i % 2 ? b : a; return [n(x + q * Math.cos(t)), n(y + q * Math.sin(t))]; });
function shape(src) {
  if (/^M/.test(src)) return src;
  const [v, ...rest] = src.split(/\s+/), a = rest.map(Number);
  if (a.some(Number.isNaN)) throw new Error(`bad number in "${src}"`);
  if (v === 'r') return R(a[0], a[1], a[2], a[3], a[4] ?? 2);
  if (v === 'c') return C(...a);
  if (v === 'e') return `M${n(a[0] + a[2])} ${a[1]}a${a[2]} ${a[3]} 0 1 1 ${n(-2 * a[2])} 0 ${a[2]} ${a[3]} 0 0 1 ${n(2 * a[2])} 0Z`;
  if (v === 'p') return P(pairs(a.slice(1)), a[0]);
  if (v === 'o') return Po(pairs(a.slice(1)), a[0]);
  if (v === 's') { const q = pairs(a.slice(1)); return P([...q, ...q.filter(([x]) => x !== 12).reverse().map(([x, y]) => [n(24 - x), y])], a[0]); }
  if (v === 'st') return P(star(...a), 0.4);
  throw new Error(`unknown shape "${src}"`);
}
/** Turns the text after the second colon into a function that returns the drawing's parts. */
export function read(body, where) {
  const items = body.split(';').map((s) => { const q = s.trim().match(/^([blkhfxtp])(2|\*\d+)? (.+)$/); if (!q) throw new Error(`${where}: cannot read item "${s}"`); return q.slice(1); });
  const parts = () => Object.fromEntries(items.map(([k, rep, src], j) => {
    // p w M...: a line for official signs. It is w wide in solid and never gets a second tone in duotone.
    if (k === 'p') { const [, w, d] = src.match(/^(\S+) (M.+)$/); return [`shape-${j + 1}`, [['n', d, +w], ['o', d]]]; }
    const d = shape(src.trim());
    const all = !rep ? d : rep === '2' ? d + mirror(d) : Array.from({ length: +rep.slice(1) }, (_, t) => (t ? rotate(d, (360 / +rep.slice(1)) * t) : d)).join('');
    return [`shape-${j + 1}`, [[k, all]]];
  }));
  const sol = items.every(([k]) => k === 'p') ? (g = parts()) => Object.values(g).flat().filter(([k]) => k === 'n').map(([, d, w]) => ['l', d, w]) : undefined;
  return { parts, sol };
}
export function readSets(dir) {
  const icons = {};
  for (const f of fs.readdirSync(dir).sort()) {
    let category = '';
    for (const [i, raw] of fs.readFileSync(`${dir}/${f}`, 'utf8').split('\n').entries()) {
      const text = raw.trim(), where = `${f}:${i + 1}`;
      if (!text) continue;
      if (text.startsWith('#')) { category = text.slice(1).trim(); continue; }
      const m = text.match(/^([a-z][a-z0-9-]*)(<?) = ([^:]+) : (.+)$/);
      if (!m) throw new Error(`${where}: cannot read "${text}"`);
      const [, id, flip, aliases, body] = m;
      if (icons[id]) throw new Error(`${where}: ${id} is defined twice`);
      const { parts, sol } = read(body, where);
      icons[id] = { category, aliases: aliases.split(',').map((s) => s.trim()), rtl: flip ? 'mirror' : 'none', parts, ...(sol && { sol }) };
    }
  }
  return icons;
}
