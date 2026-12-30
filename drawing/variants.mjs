// Systematic icons: action versions of a base drawing, plus letters, numbers, clock times, moon phases, arrows and shapes.
import fs from 'node:fs';
import { C, P, R, S as sharpMode, n, starPts } from './shapes.mjs';
import { mirror, rotate, star } from './read-set.mjs';

const HOSTS = `bookmark calendar clipboard clock cloud document folder bell call mail message microphone camera image key lock shield user home globe map-pin cart gift package receipt shopping-bag store bank credit-card wallet eye heart star tag
people phone laptop monitor tablet database server printer wifi browser book briefcase invoice id-card television battery car bus truck train airplane bicycle building hospital school hotel pill music-note film gallery ticket trophy flag passport suitcase fuel-pump bed coffee-cup chart-bar layers puzzle newspaper coin football ship headphones speaker clapperboard shopping-basket`.split(/\s+/);

const B = 18.25;
const heart = 'M18.25 21.4C16.4 20 14.75 18.75 14.75 17.1A1.85 1.85 0 0 1 18.25 16.25 1.85 1.85 0 0 1 21.75 17.1C21.75 18.75 20.1 20 18.25 21.4Z';
// id: [aliases, items]
export const ACTIONS = {
  plus: [['add', 'new', 'create'], () => [['l', 'M18.25 15.5V21M15.5 18.25H21']]],
  minus: [['remove', 'subtract', 'less'], () => [['l', 'M15.5 18.25H21']]],
  x: [['cancel', 'delete', 'failed'], () => [['l', 'M16.25 16.25 20.25 20.25M20.25 16.25 16.25 20.25']]],
  check: [['done', 'approved', 'verified'], () => [['l', 'M15.25 18.5 17.35 20.6 21.25 16.25']]],
  up: [['upload', 'increase', 'send'], () => [['l', 'M18.25 21.25V15.5M15.75 17.75 18.25 15.25 20.75 17.75']]],
  down: [['download', 'decrease', 'receive'], () => [['l', 'M18.25 15.25V21M15.75 18.75 18.25 21.25 20.75 18.75']]],
  search: [['find', 'look up', 'inspect'], () => [['l', C(17.5, 17.5, 2.25) + 'M19.25 19.25 21.25 21.25']]],
  alert: [['warning', 'problem', 'important'], () => [['l', 'M18.25 15V18.25'], ['f', C(18.25, 21, 1)]]],
  question: [['help', 'unknown', 'support'], () => [['l', 'M16.4 16.6A1.9 1.9 0 1 1 18.25 18.6V18.9'], ['f', C(18.25, 21.3, 0.95)]]],
  heart: [['favourite', 'liked', 'love'], () => [['f', heart]]],
  star: [['favourite', 'featured', 'rated'], () => [['f', P(starPts(B, B + 0.15, 3.6, 1.65), 0.3)]]],
  clock: [['pending', 'scheduled', 'history'], () => [['l', C(B, B, 3.25) + 'M18.25 16.75V18.35L19.25 19']]],
  lock: [['private', 'secure', 'locked'], () => [['f', 'M15.5 17.75H21V21.5H15.5Z'], ['l', 'M16.75 17.5V16.35A1.5 1.5 0 0 1 19.75 16.35V17.5']]],
  edit: [['change', 'write', 'rename'], () => [['l', P([[15.25, 21.25], [15.75, 18.75], [19.4, 15.1], [21.4, 17.1], [17.75, 20.75]], 0.5)]]],
  off: [['disabled', 'hidden', 'none'], null],
};
export const badgeCut = (items, x0 = B, y0 = B) => ({ inside: (x, y) => Math.hypot(x - x0, y - y0) < 5.5, gap: C(x0, y0, 5.1), solidGap: C(x0, y0, 4.75), badge: () => ({ action: items() }) });
const band = (h) => { const k = n(h / Math.SQRT2); return `M${1 + k} ${1 - k}L${23 + k} ${23 - k}L${23 - k} ${23 + k}L${1 - k} ${1 + k}Z`; };
export const offCut = { inside: (x, y) => Math.abs(x - y) / Math.SQRT2 < 2.25, gap: band(1.9), solidGap: band(1.9), badge: () => ({ slash: [['l', 'M3.5 3.5 20.5 20.5']] }) };

// Letters and digits as strokes in a 6 x 9 box whose top left is 9, 7.5.
const GLYPH = {
  a: 'M8.5 16.5 12 7.5 15.5 16.5M9.75 13.5H14.25', b: 'M9.25 12H12.75A2.25 2.25 0 0 0 12.75 7.5H9.25V16.5H13A2.25 2.25 0 0 0 13 12', c: 'M15.25 9A4 4.5 0 1 0 15.25 15', d: 'M9 7.5V16.5H11A4.5 4.5 0 0 0 11 7.5Z', e: 'M15 7.5H9.5V16.5H15M9.5 12H14', f: 'M15 7.5H9.5V16.5M9.5 12H14',
  g: 'M15.25 9A4 4.5 0 1 0 15.75 13H12.75', h: 'M9 7.5V16.5M15 7.5V16.5M9 12H15', i: 'M12 7.5V16.5M10 7.5H14M10 16.5H14', j: 'M14.25 7.5V13.75A2.6 2.6 0 0 1 9 14', k: 'M9.25 7.5V16.5M15 7.5 9.25 12.75M11.25 11 15.25 16.5', l: 'M9.75 7.5V16.5H15', m: 'M8.25 16.5V7.5L12 12.75 15.75 7.5V16.5', n: 'M9 16.5V7.5L15 16.5V7.5',
  o: 'M12 7.5A3.75 4.5 0 1 1 12 16.5 3.75 4.5 0 1 1 12 7.5Z', p: 'M9.5 16.5V7.5H12.75A2.6 2.6 0 0 1 12.75 12.75H9.5', q: 'M12 7.5A3.75 4.5 0 1 1 12 16.5 3.75 4.5 0 1 1 12 7.5ZM13 14 15.75 17', r: 'M9.25 16.5V7.5H12.5A2.5 2.5 0 0 1 12.5 12.5H9.25M12.25 12.5 15 16.5', s: 'M14.75 9C14.25 8 13.25 7.5 12 7.5 10.4 7.5 9.25 8.4 9.25 9.7 9.25 12.75 14.9 11.25 14.9 14.25 14.9 15.6 13.6 16.5 12 16.5 10.6 16.5 9.5 15.9 9 14.75',
  t: 'M8.75 7.5H15.25M12 7.5V16.5', u: 'M9 7.5V13.5A3 3 0 0 0 15 13.5V7.5', v: 'M8.5 7.5 12 16.5 15.5 7.5', w: 'M7.75 7.5 9.75 16.5 12 10 14.25 16.5 16.25 7.5', x: 'M9 7.5 15 16.5M15 7.5 9 16.5', y: 'M8.75 7.5 12 12.25 15.25 7.5M12 12.25V16.5', z: 'M9 7.5H15L9 16.5H15',
  0: 'M12 7.5C14 7.5 14.75 9.5 14.75 12S14 16.5 12 16.5 9.25 14.5 9.25 12 10 7.5 12 7.5Z', 1: 'M10 9.25 12.5 7.5V16.5M10.25 16.5H14.75', 2: 'M9.25 9.75A2.75 2.5 0 1 1 14.25 11.4L9.25 16.5H15', 3: 'M9.5 8.5C10 7.8 11 7.5 12 7.5 13.6 7.5 14.6 8.4 14.6 9.7S13.6 11.9 12 11.9H11.5 12C13.8 11.9 15 12.8 15 14.2S13.7 16.5 12 16.5C10.7 16.5 9.6 16 9 15', 4: 'M13.5 16.5V7.5L8.75 14H15.5', 5: 'M14.5 7.5H9.9L9.4 11.6C10.1 11 11 10.75 12 10.75 13.7 10.75 15 11.9 15 13.6S13.7 16.5 12 16.5C10.7 16.5 9.6 16 9 15', 6: 'M14 7.5C11 8.25 9.25 10.75 9.25 13.6A2.8 2.9 0 1 0 12 10.75C10.75 10.75 9.75 11.5 9.25 13', 7: 'M9 7.5H15L11 16.5', 8: 'M12 7.5A2.25 2.15 0 1 1 12 11.8 2.25 2.15 0 1 1 12 7.5ZM12 11.8A2.75 2.35 0 1 1 12 16.5 2.75 2.35 0 1 1 12 11.8Z', 9: 'M10 16.5C13 15.75 14.75 13.25 14.75 10.4A2.8 2.9 0 1 0 12 13.25C13.25 13.25 14.25 12.5 14.75 11',
};
const NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
const DIR = { up: 0, 'up-right': 45, right: 90, 'down-right': 135, down: 180, 'down-left': 225, left: 270, 'up-left': 315 };
const poly = (k, r, turn = 0) => Array.from({ length: k }, (_, i) => { const t = ((i / k) * 360 - 90 + turn) * Math.PI / 180; return [n(12 + r * Math.cos(t)), n(12 + r * Math.sin(t))]; });

// The first 100 icons are finished SVG files, so their action versions are built from those files.
export function fromFiles(id) {
  const read = (s) => [...fs.readFileSync(`icons/${id}/${s}.svg`, 'utf8').matchAll(/<path ([^>]*)\/>/g)].map(([, a]) => ({ a, d: a.match(/ d="([^"]+)"/)?.[1] ?? a.match(/^d="([^"]+)"/)[1] }));
  const own = (s) => read(s).map(({ a, d }) => [/fill="currentColor"/.test(a) ? 'f' : 'l', d]);
  const tones = read('duotone').filter(({ a }) => a.includes('data-tone')).map(({ d }) => ['t', d]);
  const art = { false: { shape: [...tones, ...own('rounded')] }, true: { shape: own('sharp') } };
  const solid = read('solid').map(({ d }) => ['+e', d]);
  return { parts: () => art[sharpMode], sol: () => solid };
}

export function variants(sets) {
  const out = {}, put = (id, category, aliases, items, rtl = 'none') => { out[id] = { category, aliases, rtl, base: 'glyph', parts: () => Object.fromEntries(items().map((it, i) => [`shape-${i + 1}`, [it]])) }; };
  const S = 'Shapes and symbols', N = 'Navigation';
  const finished = JSON.parse(fs.readFileSync('drawing/finished.json', 'utf8')); // ids drawn before the large set; never rewritten
  const taken = new Set([...Object.keys(sets), ...finished]);

  for (const host of HOSTS) {
    const src = sets[host] ?? fromFiles(host);
    const meta = sets[host] ? src : JSON.parse(fs.readFileSync(`icons/${host}/meta.json`, 'utf8'));
    for (const [act, [words, items]] of Object.entries(ACTIONS)) {
      const id = `${host}-${act}`;
      if (host === act || taken.has(id)) continue;
      const name = host.replaceAll('-', ' ');
      out[id] = { ...src, category: meta.category, aliases: [`${name} ${words[0]}`, ...words.slice(1), meta.aliases[0]], rtl: act === 'off' || act === 'search' || act === 'edit' ? 'none' : meta.rtl, base: host, cut: items ? badgeCut(items) : offCut };
    }
  }
  for (const [g, d] of Object.entries(GLYPH)) {
    const digit = /\d/.test(g), id = digit ? `number-${NUM[g]}` : `letter-${g}`, words = digit ? [`${g}`, NUM[g], 'digit'] : [g.toUpperCase(), 'alphabet', 'character'];
    put(`${id}-circle`, S, [...words, 'round'], () => [['b', C(12, 12, 8.75)], ['k', d]]);
    put(`${id}-square`, S, [...words, 'box'], () => [['b', R(3.5, 3.5, 17, 17, 3)], ['k', d]]);
  }
  for (const [dir, deg] of Object.entries(DIR)) {
    const word = dir.replace('-', ' '), arrow = rotate('M12 16V8M8.5 11.5 12 8 15.5 11.5', deg), rtl = /left|right/.test(dir) ? 'mirror' : 'none';
    put(`arrow-${dir}-circle`, N, [`${word} arrow`, 'direction', 'round'], () => [['b', C(12, 12, 8.75)], ['k', arrow]], rtl);
    put(`arrow-${dir}-square`, N, [`${word} arrow`, 'direction', 'box'], () => [['b', R(3.5, 3.5, 17, 17, 3)], ['k', arrow]], rtl);
    if (!taken.has(`arrow-${dir}`)) put(`arrow-${dir}`, N, [`${word} arrow`, 'direction', 'move'], () => [['l', dir === 'left' ? 'M20 12H4M10 5.5 3.75 12 10 18.5' : rotate('M12 20V4M6.5 9.5 12 4 17.5 9.5', deg)]], rtl);
    if (!dir.includes('-')) {
      put(`arrow-${dir}-bold`, N, [`${word} arrow`, 'thick arrow', 'direction'], () => [['b', rotate(P([[12, 3], [20, 11.5], [15.5, 11.5], [15.5, 20.5], [8.5, 20.5], [8.5, 11.5], [4, 11.5]], 0.75), deg)]], rtl);
      put(`arrow-${dir}-to-line`, N, [`${word} to edge`, 'align', 'limit'], () => [['l', rotate('M12 20.5V7.5M7 12.5 12 7.5 17 12.5M4.5 3.5H19.5', deg)]], rtl);
      put(`chevrons-${dir}`, N, [`double ${word}`, 'fast', 'jump'], () => [['l', rotate('M6 12 12 6 18 12M6 18 12 12 18 18', deg)]], rtl);
      put(`chevron-${dir}-circle`, N, [`${word} chevron`, 'round', 'next'], () => [['b', C(12, 12, 8.75)], ['k', rotate('M8.25 13.75 12 10 15.75 13.75', deg)]], rtl);
      put(`caret-${dir}`, N, [`${word} triangle`, 'dropdown', 'sort'], () => [['b', rotate(P([[12, 7.5], [19, 16], [5, 16]], 1), deg)]], rtl);
    }
  }
  const turn = 'M8 20.5V13A4 4 0 0 1 12 9H19.5M15 4.5 19.5 9 15 13.5';
  put('turn-right', N, ['right turn', 'directions', 'route'], () => [['l', turn]]);
  put('turn-left', N, ['left turn', 'directions', 'route'], () => [['l', mirror(turn)]]);
  put('u-turn', N, ['turn around', 'directions', 'route'], () => [['l', 'M17.5 20.5V9.5A5 5 0 0 0 7.5 9.5V16.5M3.5 12.5 7.5 16.5 11.5 12.5']]);
  put('roundabout', N, ['traffic circle', 'directions', 'junction'], () => [['l', [0, 120, 240].map((a) => rotate('M6.15 8.6A6.75 6.75 0 0 1 16.05 6.6M16.3 3.7V6.85H13.15', a)).join('')]]);
  put('route-fork', N, ['junction', 'split road', 'directions'], () => [['l', 'M12 20.5V14.5L5.5 7M12 14.5 18.5 7M5 11V6.5H9.5M19 11V6.5H14.5']]);
  put('arrows-vertical', N, ['up and down', 'resize height', 'sort'], () => [['l', 'M12 3.5V20.5M7.5 8 12 3.5 16.5 8M7.5 16 12 20.5 16.5 16']]);
  put('arrows-horizontal', N, ['left and right', 'resize width', 'swap'], () => [['l', 'M3.5 12H20.5M8 7.5 3.5 12 8 16.5M16 7.5 20.5 12 16 16.5']]);
  put('arrows-swap', N, ['exchange', 'switch', 'transfer'], () => [['l', 'M4 8H20M16 4 20 8 16 12'], ['l', 'M20 16H4M8 12 4 16 8 20']]);
  put('sort-ascending', 'Interface', ['a to z', 'order', 'increase'], () => [['l', 'M7 20V4M3.5 7.5 7 4 10.5 7.5'], ['l', 'M14 6H16M14 12H18.5M14 18H21']]);
  put('sort-descending', 'Interface', ['z to a', 'order', 'decrease'], () => [['l', 'M7 4V20M3.5 16.5 7 20 10.5 16.5'], ['l', 'M14 6H21M14 12H18.5M14 18H16']]);

  const shape = { circle: () => C(12, 12, 8.75), square: () => R(4, 4, 16, 16, 2.5), rectangle: () => R(3, 6.5, 18, 11, 2), triangle: () => P([[12, 4], [21, 19.5], [3, 19.5]], 1.25), rhombus: () => P([[12, 3], [21, 12], [12, 21], [3, 12]], 1.25), pentagon: () => P(poly(5, 9), 1), hexagon: () => P(poly(6, 9), 1), heptagon: () => P(poly(7, 9), 1), octagon: () => P(poly(8, 9, 22.5), 1), oval: () => 'M21 12A9 6 0 1 1 3 12 9 6 0 1 1 21 12Z', 'half-circle': () => 'M3 16.5A9 9 0 0 1 21 16.5Z', 'quarter-circle': () => 'M4.5 4.5A15 15 0 0 1 19.5 19.5H4.5Z', parallelogram: () => P([[8, 5.5], [21, 5.5], [16, 18.5], [3, 18.5]], 1), trapezoid: () => P([[7.5, 6], [16.5, 6], [21, 18.5], [3, 18.5]], 1), cross: () => P([[9, 3.5], [15, 3.5], [15, 9], [20.5, 9], [20.5, 15], [15, 15], [15, 20.5], [9, 20.5], [9, 15], [3.5, 15], [3.5, 9], [9, 9]], 1), 'star-four': () => P(star(12, 12, 9.25, 3.5, 4), 0.5), burst: () => P(star(12, 12, 9.25, 6.75, 12), 0.4), 'speech-shape': () => 'M12 4C17 4 20.75 7 20.75 11S17 18 12 18C11 18 10 17.9 9.1 17.65L5 20.5V15.9C3.9 14.6 3.25 12.9 3.25 11 3.25 7 7 4 12 4Z', cylinder: () => 'M5 6C5 4.25 8 3 12 3S19 4.25 19 6V18C19 19.75 16 21 12 21S5 19.75 5 18Z' };
  for (const [id, f] of Object.entries(shape)) if (!taken.has(id)) put(`shape-${id.replace('-shape', '')}`, S, [id.replaceAll('-', ' '), 'geometry', 'outline'], () => [['b', f()], ...(id === 'cylinder' ? [['k', 'M5.25 6.5C6 8 8.5 9 12 9S18 8 18.75 6.5']] : [])]);
  for (let h = 1; h <= 12; h++) if (h !== 4) { const t = h * 30 * Math.PI / 180; put(`clock-${NUM[h] ?? ['ten', 'eleven', 'twelve'][h - 10]}`, S, [`${h} o'clock`, 'time', 'hour'], () => [['b', C(12, 12, 8.75)], ['k', `M12 6.5V12L${n(12 + 3.4 * Math.sin(t))} ${n(12 - 3.4 * Math.cos(t))}${h === 12 ? 'M10.5 12H13.5' : ''}`]]); }
  const phase = { new: null, 'waxing-crescent': 'M12 3.25A8.75 8.75 0 0 1 12 20.75 14 14 0 0 0 12 3.25Z', 'first-quarter': 'M12 3.25A8.75 8.75 0 0 1 12 20.75Z', 'waxing-gibbous': 'M12 3.25A8.75 8.75 0 0 1 12 20.75 14 14 0 0 1 12 3.25Z' };
  const cres = 'M12 3.25A8.75 8.75 0 0 1 12 20.75C15.5 18.5 16.5 15.5 16.5 12S15.5 5.5 12 3.25Z', gib = 'M12 3.25A8.75 8.75 0 0 1 12 20.75C8.5 18.5 7.5 15.5 7.5 12S8.5 5.5 12 3.25Z', half = phase['first-quarter'], W = 'Weather and nature';
  const moon = (id, words, fill) => put(`moon-${id}`, W, [words, 'moon phase', 'lunar'], () => [['l', C(12, 12, 8.75)], ...(fill ? [['f', fill]] : [])]);
  put('moon-new', W, ['new moon', 'moon phase', 'amavasya'], () => [['l', C(12, 12, 8.75)], ['l', 'M12 6.75A5.25 5.25 0 0 0 6.75 12']]); moon('waxing-crescent', 'waxing crescent', cres); moon('first-quarter', 'first quarter', half); moon('waxing-gibbous', 'waxing gibbous', gib);
  put('moon-full', W, ['full moon', 'moon phase', 'purnima'], () => [['b', C(12, 12, 8.75)], ['x', C(9, 9.5, 1.5)], ['x', C(14.5, 13.5, 2)], ['x', C(9.5, 15.5, 0.9)]]);
  moon('waning-gibbous', 'waning gibbous', mirror(gib)); moon('last-quarter', 'last quarter', mirror(half)); moon('waning-crescent', 'waning crescent', mirror(cres));
  const pip = { a: [8.25, 8.25], b: [15.75, 15.75], c: [15.75, 8.25], d: [8.25, 15.75], e: [12, 12], f: [8.25, 12], g: [15.75, 12] };
  ['e', 'ab', 'aeb', 'abcd', 'abcde', 'abcdfg'].forEach((s, i) => put(`dice-${NUM[i + 1]}`, 'Sports and games', [`dice ${i + 1}`, 'roll', 'board game'], () => [['b', R(4, 4, 16, 16, 3)], ...[...s].map((q) => ['x', C(...pip[q], 1.3)])]));
  for (const id of Object.keys(out)) if (taken.has(id)) throw new Error(`${id} is defined twice`);
  return out;
}
