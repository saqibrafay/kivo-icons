// Families: a frame (page, folder, bubble, circle...) with a small sign inside, an object with a badge on its corner,
// faces, skies and file formats. Every frame and sign is our own drawing; a family only decides which ones meet.
import fs from 'node:fs';
import { C, P, R, n, starPts } from './shapes.mjs';
import { read, mirror, rotate, star } from './read-set.mjs';
import { place } from './engine.mjs';
import { ACTIONS, badgeCut, fromFiles, offCut } from './variants.mjs';

const G = {};
for (const [i, l] of fs.readFileSync('drawing/glyphs.txt', 'utf8').split('\n').entries()) {
  if (!l.trim() || l[0] === '#') continue;
  const m = l.match(/^([a-z-]+) = ([^:]+) : (.+)$/);
  if (!m) throw new Error(`glyphs.txt:${i + 1}: cannot read "${l}"`);
  G[m[1]] = { words: m[2].split(',').map((s) => s.trim()), parts: read(m[3], `glyphs.txt:${i + 1}`).parts };
}
const DIR = { up: 0, 'up-right': 45, right: 90, 'down-right': 135, down: 180, 'down-left': 225, left: 270, 'up-left': 315 };
const line = (words, d, flip) => ({ words, flip, parts: () => ({ a: [['k', typeof d === 'function' ? d() : d]] }) });
for (const [dir, deg] of Object.entries(DIR)) {
  const w = dir.replace('-', ' '), f = /left|right/.test(dir), add = (id, words, d) => { G[id] = line(words, () => rotate(d, deg), f); };
  add(dir, [`${w} arrow`, 'direction', 'move'], 'M12 16V8M8.5 11.5 12 8 15.5 11.5');
  if (dir.includes('-')) { add(`out-${dir}`, [`${w} exit`, 'open outside', 'leave'], 'M12 13.5V8M9.5 10.25 12 7.75 14.5 10.25M9 16.5H15'); continue; }
  add(`chevron-${dir}`, [`${w} chevron`, 'next', 'open'], 'M8.25 13.9 12 10.1 15.75 13.9');
  add(`double-${dir}`, [`double ${w}`, 'fast', 'jump'], 'M8.5 11.25 12 7.75 15.5 11.25M8.5 15.75 12 12.25 15.5 15.75');
  add(`from-${dir}`, [`${w} from line`, 'send', 'push'], 'M12 13V7.75M9.25 10.25 12 7.5 14.75 10.25M8.5 16.25H15.5');
  add(`to-${dir}`, [`${w} to line`, 'limit', 'edge'], 'M12 16.25V10.5M9.25 13 12 10.25 14.75 13M8.5 7.75H15.5');
  add(`dash-${dir}`, [`${w} dashed`, 'pending move', 'direction'], 'M12 16.5V16.25M12 13.5V8M8.5 11.5 12 8 15.5 11.5');
  const side = (id, words, d) => add(id, words, d);
  side(`turn-${dir}`, [`turn ${w}`, 'corner', 'redirect'], 'M15.75 16H12.5A2 2 0 0 1 10.5 14V8M7.75 10.75 10.5 8 13.25 10.75');
  side(`turn-${dir}-alt`, [`turn ${w} other way`, 'corner', 'redirect'], 'M8.25 16H11.5A2 2 0 0 0 13.5 14V8M10.75 10.75 13.5 8 16.25 10.75');
}
Object.assign(G, {
  vertical: line(['up and down', 'height', 'resize'], 'M12 7.75V16.25M9.5 10.25 12 7.75 14.5 10.25M9.5 13.75 12 16.25 14.5 13.75'),
  horizontal: line(['left and right', 'width', 'resize'], 'M7.75 12H16.25M10.25 9.5 7.75 12 10.25 14.5M13.75 9.5 16.25 12 13.75 14.5'),
  diagonal: line(['diagonal', 'resize', 'scale'], 'M9 15 15 9M12 8.75H15.25V12M12 15.25H8.75V12'),
  'swap-vertical': line(['transfer up and down', 'exchange', 'data'], 'M10 16V8.25M7.75 10.5 10 8.25 12 10.25M14 8V15.75M12 13.75 14 15.75 16.25 13.5'),
  'swap-diagonal': line(['transfer', 'exchange', 'data'], () => rotate('M10 16V8.25M7.75 10.5 10 8.25 12 10.25M14 8V15.75M12 13.75 14 15.75 16.25 13.5', 45)),
  reload: line(['reload', 'restart', 'again'], 'M15.75 12A3.75 3.75 0 1 1 14.4 9.1M14.75 7.25V9.6H12.4'),
  'reload-back': line(['rotate back', 'undo', 'counterclockwise'], () => mirror('M15.75 12A3.75 3.75 0 1 1 14.4 9.1M14.75 7.25V9.6H12.4')),
  'skip-forward': line(['next', 'forward', 'track'], () => `${P([[8.5, 8.5], [13.75, 12], [8.5, 15.5]], 0.5)}M15.75 8.5V15.5`),
  'skip-back': line(['previous', 'back', 'track'], () => mirror(`${P([[8.5, 8.5], [13.75, 12], [8.5, 15.5]], 0.5)}M15.75 8.5V15.5`)),
  forward: line(['fast forward', 'skip', 'speed'], () => P([[8, 9], [11.75, 12], [8, 15]], 0.4) + P([[12.25, 9], [16, 12], [12.25, 15]], 0.4)),
  rewind: line(['rewind', 'back', 'speed'], () => mirror(P([[8, 9], [11.75, 12], [8, 15]], 0.4) + P([[12.25, 9], [16, 12], [12.25, 15]], 0.4))),
});

// frame: [glyph x, y, scale, items]. A frame whose items are only lines has no body, so its sign stays a line too.
const page = 'M6.5 3H14L19 8V19A2 2 0 0 1 17 21H7A2 2 0 0 1 5 19V4.5A1.5 1.5 0 0 1 6.5 3Z';
const cloud = 'M7 19.25A4.6 4.6 0 0 1 6.3 10.1 6.1 6.1 0 0 1 18 9.4 4.95 4.95 0 0 1 17.25 19.25Z';
const F = {
  bare: [12, 12, 1.95, []],
  circle: [12, 12, 1.12, () => [['b', C(12, 12, 8.75)]]],
  square: [12, 12, 1.12, () => [['b', R(3.5, 3.5, 17, 17, 3)]]],
  rhombus: [12, 12, 0.88, () => [['b', P([[12, 2.75], [21.25, 12], [12, 21.25], [2.75, 12]], 2.25)]]],
  badge: [12, 12, 0.95, () => [['b', P(star(12, 12, 9.75, 8, 8), 1.6)]]],
  hexagon: [12, 12, 1, () => [['b', P([0, 1, 2, 3, 4, 5].map((i) => [n(12 + 9.1 * Math.sin(i * Math.PI / 3)), n(12 - 9.1 * Math.cos(i * Math.PI / 3))]), 1.75)]]],
  octagon: [12, 12, 1.05, () => [['b', P([[8.25, 3], [15.75, 3], [21, 8.25], [21, 15.75], [15.75, 21], [8.25, 21], [3, 15.75], [3, 8.25]], 1.25)]]],
  card: [12, 12, 1, () => [['b', R(2.75, 5, 18.5, 14, 2.5)]]],
  dashed: [12, 12, 1.08, () => [['l', [0, 45, 90, 135, 180, 225, 270, 315].map((a) => rotate('M10 3.45A8.75 8.75 0 0 1 14 3.45', a)).join('')]]],
  'dashed-square': [12, 12, 1.08, () => [['l', 'M3.5 7.5V6A2.5 2.5 0 0 1 6 3.5H7.5M16.5 3.5H18A2.5 2.5 0 0 1 20.5 6V7.5M20.5 16.5V18A2.5 2.5 0 0 1 18 20.5H16.5M7.5 20.5H6A2.5 2.5 0 0 1 3.5 18V16.5M10.75 3.5H13.25M10.75 20.5H13.25M3.5 10.75V13.25M20.5 10.75V13.25']]],
  scan: [12, 12, 1.2, () => [['l', 'M3.5 7.75V5.5A2 2 0 0 1 5.5 3.5H7.75M16.25 3.5H18.5A2 2 0 0 1 20.5 5.5V7.75M20.5 16.25V18.5A2 2 0 0 1 18.5 20.5H16.25M7.75 20.5H5.5A2 2 0 0 1 3.5 18.5V16.25']]],
  file: [12, 14, 0.84, () => [['b', page], ['k', 'M13.75 3.25V8.25H18.75']]],
  folder: [12, 13.6, 0.82, () => [['b', P([[3, 4.5], [9.25, 4.5], [11.25, 7], [21, 7], [21, 19.75], [3, 19.75]], 1.75)]]],
  bubble: [12, 11.25, 1, () => [['b', 'M12 3.25C17 3.25 21 6.75 21 11.25S17 19.25 12 19.25C10.9 19.25 9.9 19.1 8.9 18.8L4.5 20.75V16.3C3.5 14.9 3 13.1 3 11.25 3 6.75 7 3.25 12 3.25Z']]],
  message: [12, 10.6, 0.95, () => [['b', P([[3, 3.5], [21, 3.5], [21, 17.5], [12, 17.5], [7.5, 21], [7.5, 17.5], [3, 17.5]], 1.6)]]],
  shield: [12, 11.75, 0.95, () => [['b', 'M12 2.75 19.75 5.5V11.5C19.75 16.25 16.75 19.75 12 21.25 7.25 19.75 4.25 16.25 4.25 11.5V5.5Z']]],
  calendar: [12, 15, 0.7, () => [['b', R(3.5, 5, 17, 15.75, 2.5)], ['l', 'M8 3V6.5M16 3V6.5'], ['k', 'M4 9.75H20']]],
  monitor: [12, 10, 0.84, () => [['b', R(3, 3.5, 18, 13, 2)], ['l', 'M12 16.5V20.5M8 20.5H16']]],
  laptop: [12, 10.25, 0.8, () => [['b', R(4.5, 4.25, 15, 12, 1.75)], ['l', 'M2.75 19.5H21.25']]],
  smartphone: [12, 10.5, 0.72, () => [['b', R(6.25, 2.75, 11.5, 18.5, 2.5)], ['k', 'M10.75 18.25H13.25']]],
  tablet: [12, 10.75, 0.9, () => [['b', R(4.5, 2.75, 15, 18.5, 2)], ['k', 'M10.75 18.5H13.25']]],
  cloud: [12.1, 13.6, 0.76, () => [['b', cloud]]],
  browser: [12, 14.3, 0.8, () => [['b', R(3, 4, 18, 16, 2)], ['k', 'M3.5 8.75H20.5']]],
  receipt: [12, 10.75, 0.88, () => [['b', P([[5, 3], [19, 3], [19, 21], [16.65, 19.25], [14.3, 21], [12, 19.25], [9.7, 21], [7.35, 19.25], [5, 21]], 0.6)]]],
  lock: [12, 15.4, 0.72, () => [['b', R(4.5, 10, 15, 11, 2.25)], ['l', 'M8 10V7.25A4 4 0 0 1 16 7.25V10']]],
  clipboard: [12, 13.9, 0.88, () => [['b', R(4.5, 4.5, 15, 16.5, 2)], ['b', R(8.5, 2.75, 7, 3.75, 1)]]],
  house: [12, 14, 0.82, () => [['b', P([[3.25, 10.75], [12, 3.25], [20.75, 10.75], [20.75, 20.75], [3.25, 20.75]], 1.75)]]],
  bag: [12, 14.6, 0.8, () => [['b', P([[5, 8], [19, 8], [20.25, 21], [3.75, 21]], 1.75)], ['l', 'M8.75 8V6.5A3.25 3.25 0 0 1 15.25 6.5V8']]],
  pin: [12, 10, 0.78, () => [['b', 'M12 21.25C8.5 17.75 4.75 14.25 4.75 10A7.25 7.25 0 0 1 19.25 10C19.25 14.25 15.5 17.75 12 21.25Z']]],
  lens: [10.5, 10.5, 0.84, () => [['b', C(10.5, 10.5, 7.25)], ['l', 'M15.75 15.75 20.75 20.75']]],
  gear: [12, 12, 0.72, () => [['b', P(star(12, 12, 9.5, 7.25, 8), 1.1)]]],
  chip: [12, 12, 0.88, () => [['b', R(5, 5, 14, 14, 2)], ['l', 'M9 5V2.75M15 5V2.75M9 21.25V19M15 21.25V19M5 9H2.75M5 15H2.75M21.25 9H19M21.25 15H19']]],
  board: [12, 9.75, 0.78, () => [['b', R(3.75, 4, 16.5, 11.5, 1)], ['l', 'M2.75 4H21.25M12 15.5V17.5M8.5 21 12 17.5 15.5 21']]],
  note: [11.25, 10.75, 0.88, () => [['b', P([[3.5, 3.5], [20.5, 3.5], [20.5, 14.5], [14.5, 20.5], [3.5, 20.5]], 1.5)], ['k', 'M14.5 20V14.5H20']]],
  book: [13, 10.25, 0.82, () => [['b', R(5, 3, 14, 18, 2)], ['k', 'M5.25 17H18.75']]],
  wallet: [10, 13.25, 0.72, () => [['b', R(3, 6, 18, 14, 2)], ['l', 'M5 6 15.5 3.25V6'], ['k', 'M16.5 13H20.75']]],
  safe: [12, 11.25, 0.85, () => [['b', R(3.5, 3.5, 17, 15.5, 2)], ['l', 'M7 19V21M17 19V21']]],
  tv: [12, 12.75, 0.86, () => [['b', R(3, 6.5, 18, 12.5, 2)], ['l', 'M8 3 12 6.5 16 3M7.5 21.25H16.5']]],
  head: [11.75, 9.75, 0.82, () => [['b', 'M12 3C16.5 3 19 6 19 9.75L20.5 13 18.75 14V16.5A1.5 1.5 0 0 1 17.25 18H15V21H8V17C5.75 15.5 4.75 13 4.75 10.25 4.75 6 7.75 3 12 3Z']]],
  window: [12, 13.9, 0.78, () => [['b', R(3, 4, 18, 16, 2)], ['k', 'M3.5 8.25H20.5'], ['x', C(6, 6.15, 0.75)], ['x', C(8.6, 6.15, 0.75)]]],
  picture: [9.5, 9.5, 0.7, () => [['b', R(3, 3.5, 18, 17, 2)], ['k', 'M7.5 20 14.5 13.5 20.5 18']]],
};

// Letters for labels, on a 2 x 2 grid.
const TYPE = { a: 'M0 2V.75L.75 0H1.25L2 .75V2M0 1.3H2', b: 'M0 0V2H1.4L2 1.6V1.3L1.5 1 1.8 .7V.35L1.4 0ZM0 1H1.5', c: 'M2 0H.5L0 .5V1.5L.5 2H2', d: 'M0 0V2H1.3L2 1.4V.6L1.3 0Z', e: 'M2 0H0V2H2M0 1H1.6', f: 'M2 0H0V2M0 1H1.6', g: 'M2 0H.5L0 .5V1.5L.5 2H2V1.1H1.2', h: 'M0 0V2M2 0V2M0 1H2', i: 'M1 0V2', j: 'M2 0V1.5L1.5 2H.5L0 1.5', k: 'M0 0V2M2 0 0 1.1M.7 .8 2 2', l: 'M0 0V2H2', m: 'M0 2V0L1 1.2 2 0V2', n: 'M0 2V0L2 2V0', o: 'M.5 0H1.5L2 .5V1.5L1.5 2H.5L0 1.5V.5Z', p: 'M0 2V0H1.5L2 .4V.8L1.5 1.2H0', q: 'M.5 0H1.5L2 .5V1.5L1.5 2H.5L0 1.5V.5ZM1.2 1.2 2.2 2.2', r: 'M0 2V0H1.5L2 .4V.8L1.5 1.15H0M1.1 1.15 2 2', s: 'M2 0H.4L0 .35V.7L.4 1H1.6L2 1.3V1.65L1.6 2H0', t: 'M0 0H2M1 0V2', u: 'M0 0V1.5L.5 2H1.5L2 1.5V0', v: 'M0 0 1 2 2 0', w: 'M0 0 .5 2 1 .7 1.5 2 2 0', x: 'M0 0 2 2M2 0 0 2', y: 'M0 0 1 1 2 0M1 1V2', z: 'M0 0H2L0 2H2', 0: 'M.5 0H1.5L2 .5V1.5L1.5 2H.5L0 1.5V.5Z', 1: 'M.4 .4 1.1 0V2', 2: 'M0 .35 .4 0H1.6L2 .4V.8L0 2H2', 3: 'M0 0H2L1 .85 2 1.2V1.6L1.6 2H0', 4: 'M1.5 2V0L0 1.4H2', 5: 'M2 0H0V.9H1.5L2 1.2V1.6L1.5 2H0', 6: 'M1.7 0 0 1V1.6L.4 2H1.6L2 1.6V1.2L1.6 .9H.2', 7: 'M0 0H2L.8 2', 8: 'M.4 0H1.6L2 .3V.7L1.6 1H.4L0 .7V.3ZM.4 1 0 1.3V1.7L.4 2H1.6L2 1.7V1.3L1.6 1Z', 9: 'M.3 2 2 1V.4L1.6 0H.4L0 .4V.8L.4 1.1H1.8', '+': 'M1 .3V1.7M.3 1H1.7' };
const NARROW = new Set(['i']);
/** Sets a word in strokes, centred on cx with the top at y. */
const word = (text, cx, y, w, h, gap) => {
  const cs = [...text], ws = cs.map((c) => (NARROW.has(c) ? 0 : w)), all = ws.reduce((a, b) => a + b, 0) + gap * (cs.length - 1);
  let x = cx - all / 2;
  return cs.map((c, i) => {
    const kx = w / 2, ky = h / 2, ox = NARROW.has(c) ? x - kx : x; x += ws[i] + gap;
    let cur = 'M';
    return TYPE[c].replace(/([MLHVZ])|(-?[\d.]+)/g, (t) => ` ${t}`).trim().split(/\s+/).reduce((o, t) => {
      if (/[MLHVZ]/.test(t)) { cur = t; o.i = 0; o.d += t; return o; }
      const horiz = cur === 'H' || (cur !== 'V' && o.i % 2 === 0); o.i++;
      o.d += `${n(horiz ? ox + t * kx : y + t * ky)} `; return o;
    }, { d: '', i: 0 }).d;
  }).join('');
};

const sign = (g, x, y, k, asLine) => Object.values(g.parts()).flat().map(([kind, d]) => [asLine ? (kind === 'x' ? 'f' : 'l') : kind, k === 1 && x === 12 && y === 12 ? d : place(d, k, n(x - 12 * k), n(y - 12 * k))]);
export const names = () => Object.keys(G);

export function families(sets, taken) {
  const out = {}, skipped = [];
  const put = (id, category, aliases, items, rtl = 'none', more = {}) => {
    if (taken.has(id) || out[id]) { skipped.push(id); return; }
    out[id] = { category, aliases: [...new Set(aliases.filter((a) => a && a !== id.replaceAll('-', ' ')))], rtl, base: 'family', parts: () => Object.fromEntries(items().map((it, i) => [`shape-${i + 1}`, [it]])), ...more };
  };
  for (const [i, raw] of fs.readFileSync('drawing/families.txt', 'utf8').split('\n').entries()) {
    const l = raw.trim(), where = `families.txt:${i + 1}`;
    if (!l || l[0] === '#') continue;
    const m = l.match(/^(\S+) = (\+?\w[\w-]*) \| ([^|]+) \| ([^|]+) \| (.+)$/);
    if (!m) throw new Error(`${where}: cannot read "${l}"`);
    const [, pattern, how, category, noun, list] = m;
    for (const entry of list.trim().split(/\s+/)) {
      const [src, name = src] = entry.split('>'), id = pattern.replace('*', name);
      if (how[0] !== '+') {
        if (!F[how]) throw new Error(`${where}: no frame called ${how}`); // frame: src is a sign
        const g = G[src], [x, y, size, frame] = F[how]; if (!g) throw new Error(`${where}: no sign called ${src}`);
        // The widest signs shrink a little so they keep clear of the edge when they stand alone.
        const k = how === 'bare' && /^out-|^infinity$|^function-x$/.test(src) ? size * 0.84 : size;
        const items = typeof frame === 'function' ? frame : () => frame, plain = how === 'bare' || ['dashed', 'dashed-square', 'scan'].includes(how);
        put(id, category.trim(), [noun === '-' ? g.words[0] : `${noun.trim()} ${g.words[0]}`, ...g.words.slice(noun === '-' ? 0 : 1), noun === '-' ? '' : `${name.replaceAll('-', ' ')} ${noun.trim()}`], () => [...items(), ...sign(g, x, y, k, plain)], g.flip ? 'mirror' : 'none');
      } else { // badge: src is an object, how is the badge
        const host = sets[src] ?? fromFiles(src), meta = sets[src] ?? JSON.parse(fs.readFileSync(`icons/${src}/meta.json`, 'utf8'));
        const [bx, by] = how === '+spark' ? [18.5, 5.5] : [18.25, 18.25], act = BADGES[how.slice(1)] ?? ACTIONS[how.slice(1)]; if (!act) throw new Error(`${where}: no badge called ${how}`);
        put(id, category.trim() === '=' ? meta.category : category.trim(), [`${name.replaceAll('-', ' ')} ${act[0][0]}`, ...act[0].slice(1), meta.aliases[0]], () => [], how === '+off' ? 'none' : meta.rtl, { parts: host.parts, sol: host.sol, base: src, cut: how === '+off' ? offCut : badgeCut(act[1], bx, by) });
      }
    }
  }
  faces(put); skies(put); labels(put);
  if (process.env.KIVO_SKIPPED) console.error(`already drawn, kept as is: ${skipped.join(' ')}`);
  return out;
}

const small = (id, k, words) => [words ?? G[id].words, () => sign(G[id], 18.25, 18.25, k, true)];
const BADGES = {
  spark: [['ai', 'smart', 'generate'], () => [['f', P(starPts(18.5, 5.5, 4.4, 1.55, 4), 0.3)]]],
  copy: [['duplicate', 'copy number', 'clipboard'], () => [['l', `${R(14.75, 17.5, 4.25, 4.25, 0.8)}M17.5 15.25H20.25A1 1 0 0 1 21.25 16.25V19`]]],
  snow: [['frozen', 'freeze', 'temporary block'], () => [['l', [0, 60, 120].map((a) => rotate('M18.25 14.9V21.6', a, 18.25, 18.25)).join('')]]],
  left: [['back', 'previous', 'left'], () => [['l', 'M21.25 18.25H15.5M17.75 15.75 15.25 18.25 17.75 20.75']]],
  right: [['next', 'forward', 'move'], () => [['l', 'M15.25 18.25H21M18.75 15.75 21.25 18.25 18.75 20.75']]],
  swap: [['exchange', 'transfer', 'switch'], () => [['l', 'M15 16.75H21.25M19.5 15 21.25 16.75M21.5 19.75H15.25M17 21.5 15.25 19.75']]],
  refresh: [['sync', 'reload', 'update'], () => [['l', 'M21.25 17A3.25 3.25 0 0 0 15.4 17M21.4 14.9V17.1H19.2M15.25 19.5A3.25 3.25 0 0 0 21.1 19.5M15.1 21.6V19.4H17.3']]],
  bolt: [['fast', 'energy', 'instant'], () => [['f', P([[19.25, 14.25], [15.25, 19], [18, 19], [17.25, 22.25], [21.25, 17.5], [18.5, 17.5]], 0.3)]]],
  key: [['access', 'password', 'secret'], () => [['l', `${C(16.75, 19.75, 1.6)}M18 18.5 21.25 15.25M19.75 16.75 21 18`]]],
  user: [['person', 'account', 'owner'], () => [['f', C(18.25, 16.25, 1.75)], ['f', 'M14.9 21.75C15.1 19.75 16.4 18.75 18.25 18.75S21.4 19.75 21.6 21.75Z']]],
  gear: [['settings', 'configure', 'options'], () => [['l', C(18.25, 18.25, 1.9)], ['l', [0, 60, 120, 180, 240, 300].map((a) => rotate('M18.25 16.2V14.9', a, 18.25, 18.25)).join('')]]],
  link: small('link', 0.78), eye: small('eye', 0.78, ['view', 'preview', 'visible']), code: small('code', 0.72), shield: [['protected', 'safe', 'security'], () => [['f', 'M18.25 14.5 21.5 15.75V18.25C21.5 20.25 20 21.6 18.25 22.25 16.5 21.6 15 20.25 15 18.25V15.75Z']]],
  pause: [['hold', 'wait', 'break'], () => [['l', 'M16.75 15.75V20.75M19.75 15.75V20.75']]],
  play: [['start', 'run', 'watch'], () => [['f', P([[16, 14.75], [21.75, 18.25], [16, 21.75]], 0.6)]]],
  dots: [['more', 'typing', 'loading'], () => [['f', C(15.2, 18.75, 0.95) + C(18.25, 18.75, 0.95) + C(21.3, 18.75, 0.95)]]],
  dot: [['unread', 'active', 'new'], () => [['f', C(18.25, 18.25, 2.75)]]],
  block: [['ban', 'blocked', 'forbidden'], () => [['l', `${C(18.25, 18.25, 3.25)}M16 16 20.5 20.5`]]],
  dollar: [['money', 'price', 'pay'], () => sign(G.dollar, 18.25, 18.25, 0.78, true)],
  percent: [['discount', 'rate', 'sale'], () => [['l', 'M16 20.5 20.5 16'], ['f', C(16.25, 16.25, 1.1) + C(20.25, 20.25, 1.1)]]],
  flag: [['mark', 'report', 'goal'], () => [['l', 'M16.25 22V15H21L19.9 16.75 21 18.5H16.25']]],
  pin: [['location', 'place', 'map'], () => [['f', 'M18.25 22.5C16.75 21 15.25 19.4 15.25 17.4A3 3 0 0 1 21.25 17.4C21.25 19.4 19.75 21 18.25 22.5Z']]],
  music: [['song', 'audio', 'track'], () => [['l', 'M18.5 20.25V15L21 16.25'], ['f', C(17, 20.25, 1.6)]]],
  chart: [['statistics', 'analytics', 'report'], () => [['l', 'M15.75 21V18.5M18.25 21V15.5M20.75 21V17.25']]],
  wifi: [['wireless', 'connected', 'online'], () => [['l', 'M15 17.25A4.7 4.7 0 0 1 21.5 17.25'], ['f', C(18.25, 20.25, 1.35)]]],
  bluetooth: [['wireless', 'pair', 'connect'], () => [['l', 'M16.25 16.5 20 20 18.25 21.75V14.75L20 16.5 16.25 20']]],
  bitcoin: [['btc', 'crypto', 'coin'], () => sign(G.bitcoin, 18.25, 18.25, 0.74, true)],
  temperature: [['heat', 'degrees', 'warm'], () => [['l', 'M18.25 15V19'], ['f', C(18.25, 20.5, 1.7)]]],
};

function faces(put) {
  const eyes = {
    dots: [['x', C(8.9, 10, 1.05)], ['x', C(15.1, 10, 1.05)]], happy: [['k', 'M7.5 10.5C8 9.25 9.75 9.25 10.25 10.5M13.75 10.5C14.25 9.25 16 9.25 16.5 10.5']], closed: [['k', 'M7.5 9.75C8 11 9.75 11 10.25 9.75M13.75 9.75C14.25 11 16 11 16.5 9.75']],
    flat: [['k', 'M7.5 10H10M14 10H16.5']], cross: [['k', 'M7.75 8.75 10 11M10 8.75 7.75 11M14 8.75 16.25 11M16.25 8.75 14 11']], squeeze: [['k', 'M7.75 8.5 10 10 7.75 11.5M16.25 8.5 14 10 16.25 11.5']],
    wide: [['k', C(8.75, 9.75, 1.75)], ['k', C(15.25, 9.75, 1.75)]], stars: [['x', P(starPts(8.5, 9.75, 2.4, 1.1), 0.2)], ['x', P(starPts(15.5, 9.75, 2.4, 1.1), 0.2)]], hearts: [['x', 'M8.5 12C7.3 11 6.4 10.2 6.4 9.2A1.1 1.1 0 0 1 8.5 8.7 1.1 1.1 0 0 1 10.6 9.2C10.6 10.2 9.7 11 8.5 12Z'], ['x', 'M15.5 12C14.3 11 13.4 10.2 13.4 9.2A1.1 1.1 0 0 1 15.5 8.7 1.1 1.1 0 0 1 17.6 9.2C17.6 10.2 16.7 11 15.5 12Z']],
    winkL: [['k', 'M7.5 10.25H10'], ['x', C(15.1, 10, 1.05)]], winkR: [['x', C(8.9, 10, 1.05)], ['k', 'M14 10.25H16.5']], angry: [['k', 'M7.25 8.25 10.25 9.75M16.75 8.25 13.75 9.75'], ['x', C(9.1, 11.25, 0.95)], ['x', C(14.9, 11.25, 0.95)]], worry: [['k', 'M7.25 9 9.75 7.75M16.75 9 14.25 7.75'], ['x', C(9, 11, 0.95)], ['x', C(15, 11, 0.95)]],
    left: [['x', C(6.9, 10, 1.05)], ['x', C(12, 10, 1.05)]], right: [['x', C(12, 10, 1.05)], ['x', C(17.1, 10, 1.05)]], up: [['x', C(9, 7.75, 1.05)], ['x', C(15, 7.75, 1.05)]], down: [['x', C(9, 12.5, 1.05)], ['x', C(15, 12.5, 1.05)]], half: [['k', 'M7.25 9H10.5M13.5 9H16.75'], ['x', C(9.2, 10.6, 1)], ['x', C(15.2, 10.6, 1)]], odd: [['k', C(8.5, 9.75, 1.9)], ['x', C(15.25, 10, 1.05)]], swirl: [['k', 'M10.4 9.75A1.75 1.75 0 1 0 8.75 11.5M13.6 9.75A1.75 1.75 0 1 1 15.25 11.5']], monocle: [['x', C(8.9, 10, 1.05)], ['k', `${C(15.25, 9.75, 2.4)}M17 11.5V15`]],
  };
  const mouth = { smile: 'M8 14C9 16 10.25 16.75 12 16.75S15 16 16 14', small: 'M10 15C11 15.9 13 15.9 14 15', open: 'k:M7.75 13.5H16.25C16 16 14.25 17.5 12 17.5S8 16 7.75 13.5Z', frown: 'M8.25 16.5C9.25 14.75 10.5 14.25 12 14.25S14.75 14.75 15.75 16.5', flat: 'M9 15.25H15', o: 'k:' + C(12, 15.25, 1.75), bigO: 'k:M12 13C13.6 13 14.4 14.1 14.4 15.4S13.6 17.8 12 17.8 9.6 16.7 9.6 15.4 10.4 13 12 13Z', zig: 'M8 15.75 9.5 14.25 11 15.75 12.75 14.25 14.25 15.75 16 14.25', side: 'M9 15.75 15 14.25', kiss: 'M11.5 13.25C13.5 13.25 13.5 15 11.75 15 13.5 15 13.5 16.75 11.5 16.75', teeth: 'k:M8 13.5H16V16.75H8ZM12 13.5V16.75', none: '', drool: 'M8.5 14H15.5M14 14V17A1 1 0 0 0 16 17V14' , tongue: 'M8 13.75H16M11 13.75V16.25A1.5 1.5 0 0 0 14 16.25V13.75', smirk: 'M9 15.5C11.5 16.25 14 15.5 15.5 13.5', wavy: 'M8.5 15.25C9.5 14.25 10.5 14.25 11.5 15.25S14 16.25 15.5 14.75', zip: 'M8 15.25H16M9.5 14.25V16.25M12 14.25V16.25M14.5 14.25V16.25' };
  const list = `annoyed flat side|bored half flat|confused dots wavy|crazy odd open|dead cross flat|displeased dots side|drooling happy drool|evil angry smile|furious angry zig|flushed wide flat|grimacing dots teeth|grinning dots open|kissing dots kiss|kissing-closed closed kiss|laughing squeeze open|look-down down small|look-left left small|look-right right small|look-up up small|monocle monocle flat|mute dots none|nerd wide smile|pensive closed flat|relieved closed small|dizzy cross smile|sad-dizzy cross frown|swirl swirl bigO|senseless flat flat|shocked wide bigO|silenced dots zip|star-eyes stars open|suspicious half side|tongue dots tongue|tongue-wink-left winkL tongue|tongue-wink-right winkR tongue|tongue-closed squeeze tongue|unamused half frown|wink-left winkL smile|worried worry frown|nervous worry zig|happy happy smile|joyful happy open|love-kiss hearts kiss|smirk half smirk|amazed stars o|scared worry bigO|yawning closed bigO|content closed smile|crying closed frown|playful odd tongue|skeptical odd side|ill swirl wavy|whistling up o`.split('|');
  const extra = { crying: [['k', 'M7 13V17M17 13V17']] };
  for (const l of list) { const [id, e, m] = l.split(' '), d = mouth[m]; put(`face-${id}`, 'Emojis', [`${id.replaceAll('-', ' ')} emoji`, 'emotion', 'mood', 'reaction'], () => [['b', C(12, 12, 9)], ...eyes[e], ...(d ? [['k', d.replace('k:', '')]] : []), ...(extra[id] ?? [])]); }
}

function skies(put) {
  const W = 'Weather', low = 'M7.25 15.5A4 4 0 0 1 6.75 7.55 5.4 5.4 0 0 1 17.1 7 4.3 4.3 0 0 1 16.75 15.5Z', side = 'M6 16A3.6 3.6 0 0 1 5.6 8.85 4.9 4.9 0 0 1 15 8.4 3.85 3.85 0 0 1 14.6 16Z';
  const sun = [['l', 'M13.5 4.6A4.25 4.25 0 0 1 19 10.75M15.75 1.75V1.8M20.25 4 20 4.25M22.1 8.75H22']], moon = [['l', 'M11.75 4.5C12.5 3.4 13.7 2.75 15 2.6A4.4 4.4 0 0 0 20.9 8.6 5.9 5.9 0 0 1 18.2 12']];
  const fall = {
    'little-rain': ['light rain', 'drizzle', 'M8 19V20.5M12 19V20.5M16 19V20.5'], 'mid-rain': ['rain', 'shower', 'M8 18.5V21.25M12 18.5V21.25M16 18.5V21.25'], 'big-rain': ['heavy rain', 'downpour', 'M6.5 18.25V21.5M10.25 18.25V21.5M14 18.25V21.5M17.75 18.25V21.5'], 'angled-rain': ['windy rain', 'slanted rain', 'M8.5 18.5 7 21.25M12.75 18.5 11.25 21.25M17 18.5 15.5 21.25'],
    'little-snow': ['light snow', 'flurry', '.8 19.5,12 21,16 19.5'], 'mid-snow': ['snow', 'snowfall', '.7 18.75,12 18.75,17 18.75,9.5 21.5,14.5 21.5'], 'big-snow': ['heavy snow', 'blizzard', '*'], hailstone: ['hail', 'ice storm', 'o'], zap: ['lightning', 'thunder', 'z'], 'angled-rain-zap': ['thunderstorm', 'storm rain', 'zr'],
    'slow-wind': ['breeze', 'light wind', 'M5.5 18.75H13A1.35 1.35 0 1 1 11.6 20.3'], 'fast-wind': ['strong wind', 'gale', 'M4.5 18.5H16.75A1.4 1.4 0 1 0 15.5 20.4M6.5 21.25H11.5'], fog: ['mist', 'haze', 'M5 18.75H19M7.5 21.5H16.5'],
  };
  const drop = (v) => v[0] === '.' ? [['f', v.slice(1).split(',').map((p) => C(...p.split(' ').map(Number), 1.05)).join('')]] : v === '*' ? [['l', [[8, 19.75], [16, 19.75]].map(([x, y]) => [0, 60, 120].map((a) => rotate(`M${x} ${y - 1.9}V${y + 1.9}`, a, x, y)).join('')).join('')]] : v === 'o' ? [['l', C(8, 19.75, 1.15) + C(16, 19.75, 1.15) + C(12, 21, 1.15)]] : v === 'z' ? [['l', 'M12.75 13 10.25 17.25H13.75L11.5 21.5']] : v === 'zr' ? [['l', 'M12.75 13 10.25 17.25H13.75L11.5 21.5M7.5 18.5 6 21.25M18 18.5 16.5 21.25']] : [['l', v]];
  const zapGap = (v) => (v[0] === 'z' ? [['k', 'M12.75 13 11.25 15.5']] : []);
  for (const [k, [w1, w2, v]] of Object.entries(fall)) {
    put(`cloud-${k}`, W, [w1, w2, 'forecast'], () => [['b', low], ...drop(v)]);
    put(`sun-cloud-${k}`, W, [`${w1} by day`, w2, 'sunny spells'], () => [['b', side], ...sun, ...drop(v)]);
    put(`moon-cloud-${k}`, W, [`${w1} at night`, w2, 'night forecast'], () => [['b', side], ...moon, ...drop(v)]);
  }
}

function labels(put) {
  const FILES = { pdf: 'portable document', doc: 'word processing', docx: 'word processing', xls: 'spreadsheet', csv: 'comma separated', ppt: 'slides', txt: 'plain text', rtf: 'rich text', png: 'image', jpg: 'photo', gif: 'animated image', svg: 'vector image', raw: 'camera image', tif: 'print image', bmp: 'bitmap', ico: 'site icon', psd: 'layered image', eps: 'vector print', webp: 'web image', mp3: 'audio', wav: 'audio', aac: 'audio', ogg: 'audio', mp4: 'video', mov: 'video', avi: 'video', mkv: 'video', zip: 'compressed', rar: 'compressed', '7z': 'compressed', tar: 'archive', html: 'web page', css: 'styles', js: 'script', jsx: 'component', ts: 'typed script', tsx: 'typed component', json: 'data', xml: 'data', xsl: 'transform', yml: 'configuration', md: 'markdown', sql: 'database query', php: 'server script', py: 'script', java: 'program', c: 'source', cpp: 'source', rs: 'source', go: 'source', sh: 'shell script', exe: 'application', apk: 'phone app', iso: 'disc image', ttf: 'font', otf: 'font', log: 'log', bak: 'backup', epub: 'e-book', key: 'certificate', ics: 'calendar', stl: '3d model', obj: '3d model', dwg: 'drawing', hdr: 'wide range image' };
  for (const [f, w] of Object.entries(FILES)) {
    const sz = f.length === 4 ? [3.1, 1.75] : f.length === 3 ? [4.2, 2] : [5, 2.25];
    put(`file-type-${f}`, 'Files and folders', [`${f} file`, w, `${f} format`, 'extension'], () => [['b', 'M6 11V4.5A1.75 1.75 0 0 1 7.75 2.75H13.75L18 7V11Z'], ['k', 'M13.25 3.25V7.5H17.5'], ['l', word(f, 12, 14.5, sz[0], 6.25, sz[1])]], 'none', { w: 1.5 });
  }
  const TAGS = [['hd', 'Media', 'high definition'], ['sd', 'Media', 'standard definition'], ['uhd', 'Media', 'ultra high definition'], ['4k', 'Image and camera', 'resolution', 'four-k'], ['8k', 'Image and camera', 'resolution', 'eight-k'], ['hdr', 'Image and camera', 'wide range'], ['raw', 'Image and camera', 'unprocessed'], ['gif', 'Image and camera', 'animated image'], ['cc', 'Media', 'closed captions'], ['fm', 'Media', 'radio band'], ['am', 'Media', 'radio band'], ['ar', 'Devices', 'augmented reality'], ['vr', 'Devices', 'virtual reality'], ['nfc', 'Devices', 'tap to pay'], ['usb', 'Devices', 'connector'], ['gps', 'Maps', 'positioning'], ['tv', 'Devices', 'television'], ['3d', 'Editing', 'three dimensions', 'three-d'], ['2d', 'Editing', 'flat', 'two-d'], ['3g', 'Wi-Fi and signal', 'mobile network', 'three-g'], ['4g', 'Wi-Fi and signal', 'mobile network', 'four-g'], ['5g', 'Wi-Fi and signal', 'mobile network', 'five-g'], ['lte', 'Wi-Fi and signal', 'mobile network'], ['sim', 'Wi-Fi and signal', 'mobile card'], ['ai', 'AI', 'artificial intelligence'], ['gpt', 'AI', 'language model'], ['seo', 'Business', 'search ranking'], ['ceo', 'Business', 'chief executive'], ['hr', 'Business', 'human resources'], ['crm', 'Business', 'customer records'], ['kpi', 'Business', 'target measure'], ['roi', 'Business', 'return on investment'], ['vip', 'Awards', 'special guest'], ['pro', 'Awards', 'paid plan'], ['new', 'Alerts', 'fresh'], ['sos', 'Alerts', 'emergency'], ['ico', 'Crypto', 'coin offering'], ['nft', 'Crypto', 'digital token'], ['dao', 'Crypto', 'member owned'], ['sms', 'Communication', 'text message'], ['faq', 'Communication', 'questions'], ['id', 'Security', 'identity'], ['pin', 'Security', 'code'], ['otp', 'Security', 'one time code'], ['vpn', 'Security', 'private network'], ['ssl', 'Security', 'encryption'], ['uv', 'Weather', 'sun strength'], ['am-pm', null], ['ok', 'Check and validation', 'agreed'], ['off', 'Settings', 'switched off'], ['on', 'Settings', 'switched on'], ['beta', 'Programming', 'test version'], ['api', 'Programming', 'interface'], ['sdk', 'Programming', 'developer kit'], ['php', 'Programming', 'server language'], ['css', 'Programming', 'styles'], ['js', 'Programming', 'script language'], ['sql', 'Programming', 'database language'], ['cpp', 'Programming', 'language'], ['zsh', 'Programming', 'shell'], ['url', 'Links', 'web address'], ['www', 'Links', 'web'], ['abc', 'Education', 'letters'], ['atm', 'Money and payments', 'cash machine'], ['emi', 'Money and payments', 'monthly instalment'], ['pos', 'Money and payments', 'point of sale'], ['ev', 'Energy', 'electric vehicle'], ['co2', 'Energy', 'carbon dioxide'], ['h2o', 'Energy', 'water'], ['ph', 'Science', 'acidity'], ['mri', 'Medical', 'scan'], ['icu', 'Medical', 'intensive care'], ['ecg', 'Medical', 'heart test'], ['b+', 'Medical', 'blood group', 'blood-b-positive'], ['a+', 'Medical', 'blood group', 'blood-a-positive'], ['o+', 'Medical', 'blood group', 'blood-o-positive'], ['kg', 'Gym and fitness', 'weight'], ['km', 'Maps', 'distance'], ['usd', 'Money and payments', 'us dollar'], ['eur', 'Money and payments', 'euro'], ['gbp', 'Money and payments', 'british pound'], ['jpy', 'Money and payments', 'japanese yen'], ['inr', 'Money and payments', 'indian rupee'], ['aed', 'Money and payments', 'uae dirham'], ['sar', 'Money and payments', 'saudi riyal'], ['omr', 'Money and payments', 'omani rial'], ['bhd', 'Money and payments', 'bahraini dinar'], ['kwd', 'Money and payments', 'kuwaiti dinar'], ['qar', 'Money and payments', 'qatari riyal'], ['chf', 'Money and payments', 'swiss franc'], ['cny', 'Money and payments', 'chinese yuan'], ['aud', 'Money and payments', 'australian dollar'], ['cad', 'Money and payments', 'canadian dollar'], ['try', 'Money and payments', 'turkish lira'], ['rub', 'Money and payments', 'russian ruble'], ['krw', 'Money and payments', 'korean won'], ['brl', 'Money and payments', 'brazilian real'], ['zar', 'Money and payments', 'south african rand'], ['ltc', 'Crypto', 'litecoin'], ['btc', 'Crypto', 'bitcoin'], ['eth', 'Crypto', 'ethereum']];
  for (const [t, cat, w, id = t] of TAGS) if (cat) {
    const L = t.length, sz = L === 4 ? [2.6, 1.6] : L === 3 ? [3.4, 1.9] : L === 2 ? [4.4, 2.4] : [5, 2];
    put(`label-${id.replace('+', '')}`, cat, [t, w, 'text label', 'badge'], () => [['b', R(2.5, 5, 19, 14, 2.75)], ['k', word(t, 12, 9, sz[0], 6, sz[1])]]);
  }
}
