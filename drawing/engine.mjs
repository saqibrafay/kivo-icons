// Turns drawing items into the four styles. An item is [kind, path, solidWidth?].
// b body, l line, k line over a body (cut out in solid), h hole, f dot, x dot over a body, t duotone-only fill,
// m/n/o/u duotone line variations used by the first set.
import CKI from 'canvaskit-wasm';
import { setSharp, n } from './shapes.mjs';

const CK = await CKI();
const { Union, Difference } = CK.PathOp;
const parse = (d) => { const p = CK.Path.MakeFromSVGString(d); if (!p) throw new Error(`bad path ${d}`); return p; };
const out = (p) => { const d = tidy(p.toSVGString()); p.delete(); return d; };
export const tidy = (d) => d.replace(/-?\d*\.?\d+(?:e-?\d+)?/g, (v) => ' ' + n(+v)).replace(/([A-Za-z]) /g, '$1').replace(/ -/g, '-').replace(/ +/g, ' ').replace(/ ?([A-Za-z]) ?/g, '$1').trim();
export const mirror = (d) => { const p = parse(d); p.transform([-1, 0, 24, 0, 1, 0, 0, 0, 1]); return out(p); };
export const rotate = (d, deg, x = 12, y = 12) => { const p = parse(d); p.transform(CK.Matrix.rotated((deg * Math.PI) / 180, x, y)); return out(p); };
const placed = new Map();
export const place = (d, k, x, y) => { const key = `${d}|${k}|${x}|${y}`; if (!placed.has(key)) placed.set(key, move(d, k, x, y)); return placed.get(key); };
const move = (d, k, x, y) => { const p = parse(d); p.transform([k, 0, x, 0, k, y, 0, 0, 1]); return out(p); };
const thick = (d, w, deg) => { const p = parse(d); if (deg) p.transform(CK.Matrix.rotated((deg * Math.PI) / 180, 12, 12)); p.stroke({ width: w, cap: CK.StrokeCap.Round, join: CK.StrokeJoin.Round, precision: 4 }); return p; };
const combine = (a, b, op) => { if (!a.op(b, op)) throw new Error('path op failed'); b.delete(); };

function solidPath(ops) {
  const acc = new CK.Path();
  for (const [k, d, w, deg] of ops) {
    if (k === '+' || k === '-' || k === '+e') { const p = parse(d); if (k === '+e') p.setFillType(CK.FillType.EvenOdd); if (deg) p.transform(CK.Matrix.rotated((deg * Math.PI) / 180, 12, 12)); combine(acc, p, k === '-' ? Difference : Union); }
    if (w) combine(acc, thick(d, w, deg), k === '+' || k === 'l' ? Union : Difference);
  }
  acc.simplify();
  return acc;
}
// Bodies first, then cut-outs. A dot listed after a hole sits inside it, so it is drawn last.
const defaultOps = (all, w) => {
  const hole = all.findIndex(([k]) => k === 'h'), late = (i) => hole >= 0 && i > hole;
  return [
    ...all.flatMap(([k, d, g], i) => k === 'b' ? [...(g === 'gap' ? [['-', d, 4]] : []), ['+', d, 1.5]] : 'lmn'.includes(k) ? [['l', d, w]] : k === 'f' && !late(i) ? [['+', d, 0.4]] : []),
    ...all.flatMap(([k, d]) => k === 'k' ? [['x', d, 1.5]] : k === 'h' ? [['-', d, 0]] : k === 'x' ? [['-', d, 0.2]] : []),
    ...all.flatMap(([k, d], i) => (k === 'f' && late(i) ? [['+', d, 0.4]] : [])),
  ];
};

/** Keeps the pieces of a line that lie outside `gap`, as real strokes, so stroke width stays adjustable. */
function clipLine(d, inside) {
  const p = parse(d), it = new CK.ContourMeasureIter(p, false, 8), parts = [];
  let touched = false;
  for (let c = it.next(); c; c = it.next()) {
    const L = c.length(), N = Math.max(24, Math.ceil(L * 2.5)), at = (t) => { const [x, y] = c.getPosTan(t); return inside(x, y); };
    const cuts = [], closed = c.isClosed(); let prev = at(0), from = prev ? null : 0;
    for (let i = 1; i <= N; i++) {
      const t = (L * i) / N, now = at(t);
      if (now !== prev) { let a = (L * (i - 1)) / N, b = t; for (let k = 0; k < 12; k++) { const m = (a + b) / 2; at(m) === prev ? (a = m) : (b = m); } if (prev) from = b; else { cuts.push([from, a]); from = null; } prev = now; }
    }
    if (from !== null) cuts.push([from, L]);
    const seg = ([a, b]) => out(c.getSegment(a, b, true));
    if (cuts.length === 1 && cuts[0][0] === 0 && cuts[0][1] === L) parts.push(seg([0, L]) + (closed ? 'Z' : ''));
    else {
      touched = true;
      const kept = cuts.map((q) => ({ d: seg(q), len: q[1] - q[0] }));
      // On a closed outline the first and last pieces meet at the start point, so they become one line.
      if (closed && cuts.length > 1 && cuts[0][0] === 0 && cuts.at(-1)[1] === L) {
        const first = kept.shift(), last = kept.at(-1);
        last.d += first.d.replace(/^M ?-?[\d.]+[ ,]*-?[\d.]+ ?/, (m) => (/^[-\d.]/.test(first.d.slice(m.length)) ? 'L' : ''));
        last.len += first.len;
      }
      parts.push(...kept.filter((k) => k.len > 2.2).map((k) => k.d)); // shorter pieces read as dirt
    }
    c.delete();
  }
  p.delete();
  return touched ? parts.join('') : d;
}
const clipFill = (d, gap) => { const p = parse(d); combine(p, parse(gap), Difference); return out(p); };

const ATTR = { round: 'fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"', sharp: 'fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="square" stroke-linejoin="miter"', solid: 'fill="currentColor" stroke="none"' };
const wrap = (a, g) => `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" ${ATTR[a]}>\n${g.map(([id, ps]) => `  <g id="${id}">\n${ps.map((p) => `    ${p}`).join('\n')}\n  </g>`).join('\n')}\n</svg>\n`;
const tone = (d, o = 0.24) => `<path data-tone="secondary" fill="currentColor" fill-opacity="${o}" stroke="none" d="${d}"/>`;
const line = (d) => `<path d="${d}"/>`, dot = (d) => `<path fill="currentColor" stroke="none" d="${d}"/>`;

/** parts(): { partId: items }. cut: { inside(x, y), gap, badge(): items, solidGap } removes a region and adds a badge there. */
const solids = new Map();
export function draw({ parts, w = 2, sol, base }, cut) {
  const groups = (duo) => {
    const g = parts(), flat = Object.values(g).flat();
    // Line-only drawings have no body to tint, so the last line (or a wide echo of the only one) becomes the second tone.
    const bare = duo && !flat.some(([k]) => 'btmou'.includes(k));
    const lines = flat.filter(([k]) => k === 'l'), soft = bare && lines.length > 1 ? lines.at(-1) : null;
    const L = (d) => { const c = cut ? clipLine(d, cut.inside) : d; return c ? [line(c)] : []; };
    const F = (d, make) => { const c = cut ? clipFill(d, cut.gap) : d; return c ? [make(c)] : []; };
    const wide = (d, s = 1.75, o = 0.45) => F(out(solidPath([['l', d, s]])), (x) => tone(x, o));
    const item = (it) => { const [k, d] = it; switch (k) {
      case 'n': return duo ? [] : L(d);
      case 'o': return duo ? L(d) : [];
      case 'u': return duo ? wide(d) : [];
      case 't': return duo ? F(d, tone) : [];
      case 'b': return duo ? [...F(d, tone), ...L(d)] : L(d);
      case 'f': case 'x': return F(d, dot);
      case 'm': return duo ? wide(d) : L(d);
      default: return it === soft ? wide(d) : [...(bare && !soft && it === lines[0] ? wide(d, 4.25, 0.24) : []), ...L(d)];
    } };
    const res = Object.entries(g).map(([id, items]) => [id, items.flatMap(item)]).filter(([, p]) => p.length);
    if (bare && !lines.length && flat.length) res[0][1].unshift(...wide(flat[0][1], 4.5, 0.24));
    if (cut) for (const [id, items] of Object.entries(cut.badge())) res.push([id, items.map(([k, d]) => (k === 'f' ? dot(d) : line(d)))]);
    return res;
  };
  setSharp(false);
  const rounded = wrap('round', groups(false)), duotone = wrap('round', groups(true));
  const g = parts(), make = () => solidPath(sol ? sol(g) : defaultOps(Object.values(g).flat(), w));
  if (cut && !solids.has(base)) { const p = make(); solids.set(base, p.toSVGString()); p.delete(); }
  const acc = cut ? parse(solids.get(base)) : make();
  if (cut) acc.setFillType(CK.FillType.EvenOdd);
  if (cut) { combine(acc, parse(cut.solidGap ?? cut.gap), Difference); const b = solidPath(defaultOps(Object.values(cut.badge()).flat(), 1.9)); combine(acc, b, Union); acc.simplify(); }
  const solid = wrap('solid', [[Object.keys(g)[0], [`<path fill-rule="evenodd" d="${out(acc)}"/>`]]]);
  setSharp(true);
  const sharp = wrap('sharp', groups(false));
  setSharp(false);
  return { rounded, sharp, solid, duotone };
}
