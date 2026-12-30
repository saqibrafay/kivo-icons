// Small path helpers shared by the drawing engine and its text sets.
export let S = false; // sharp mode
export const setSharp = (v) => { S = v; };
export const n = (v) => +v.toFixed(2);
export const R = (x, y, w, h, r = 2.5) => S || !r ? `M${x} ${y}H${n(x + w)}V${n(y + h)}H${x}Z` : `M${n(x + r)} ${y}H${n(x + w - r)}a${r} ${r} 0 0 1 ${r} ${r}V${n(y + h - r)}a${r} ${r} 0 0 1 -${r} ${r}H${n(x + r)}a${r} ${r} 0 0 1 -${r} -${r}V${n(y + r)}a${r} ${r} 0 0 1 ${r} -${r}Z`;
export const C = (x, y, r) => `M${n(x + r)} ${y}a${r} ${r} 0 1 1 ${n(-2 * r)} 0 ${r} ${r} 0 0 1 ${n(2 * r)} 0Z`;
const Q = (x, y, r) => S ? `M${n(x - r)} ${n(y - r)}h${n(2 * r)}v${n(2 * r)}h${n(-2 * r)}Z` : C(x, y, r);
const poly = (p, r, closed) => { let d = ''; p.forEach(([x, y], i) => { const a = p[i - 1] ?? (closed ? p.at(-1) : null), b = p[i + 1] ?? (closed ? p[0] : null); if (!a || !b || S || !r) { d += `${d ? 'L' : 'M'}${x} ${y}`; return; } const to = (q) => { const l = Math.hypot(q[0] - x, q[1] - y), k = Math.min(r, l / 2) / l; return `${n(x + (q[0] - x) * k)} ${n(y + (q[1] - y) * k)}`; }; d += `${d ? 'L' : 'M'}${to(a)}Q${x} ${y} ${to(b)}`; }); return d + (closed ? 'Z' : ''); };
export const P = (p, r = 1.5) => poly(p, r, true), Po = (p, r = 1.5) => poly(p, r, false);
export const starPts = (x, y, a, b, c = 5) => Array.from({ length: c * 2 }, (_, i) => { const r = i % 2 ? b : a, t = -Math.PI / 2 + (i * Math.PI) / c; return [n(x + r * Math.cos(t)), n(y + r * Math.sin(t))]; });
