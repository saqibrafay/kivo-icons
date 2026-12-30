// Icons that show one symbol in different frames (ethereum, ethereum-circle, ethereum-badge) belong to one tile on the site.
export const SHAPES = ['plain', 'circle', 'triangle', 'square', 'badge', 'rhombus', 'hexagon', 'octagon', 'dashed-circle', 'dashed-square'];
const NAMES = 'dashed-circle|dashed-square|circle|square|badge|rhombus|hexagon|octagon|dashed';
const END = new RegExp(`^(.+?)-(${NAMES})$`), START = new RegExp(`^(${NAMES})-(.+)$`);
// Real things that only sound like a framed symbol, and the shapes themselves.
const NOT = /^(shape-.*|square-wave|set-square|line-cap-square|square-rounded|(square|circle)-(outline|filled)|(name|police|security)-badge|(tree|ruler)-square|(users|workflow)-circle)$/;
// Icons whose name does not say which frame they have.
const KNOWN = { exclamation: ['alert', 'plain'], warning: ['alert', 'triangle'], 'question-mark': ['question', 'plain'], question: ['question', 'circle'], info: ['info', 'circle'], clock: ['clock', 'circle'], bitcoin: ['bitcoin', 'circle'] };
// The sign inside a frame and the icon that shows it alone.
const ALONE = { x: 'close', at: 'at-sign', bulb: 'light-bulb', bolt: 'lightning', sparkle: 'sparkles', mic: 'microphone', music: 'music-note', volume: 'volume-high', gear: 'settings', tool: 'wrench', drop: 'droplet', bag: 'shopping-bag', box: 'package', plane: 'send', phone: 'call', snow: 'snowflake', wave: 'waveform', fork: 'fork-knife', file: 'document', game: 'game-controller', clip: 'paperclip', git: 'git-branch', litecoin: 'litecoin-sign', users: 'people', pulse: 'heartbeat', 'chart-bars': 'chart-bar', 'dots-vertical': 'more-vertical', dots: 'more-horizontal', 'skip-forward': 'skip-next', 'skip-back': 'skip-previous', forward: 'fast-forward', graduation: 'graduation-cap', 'double-up': 'chevrons-up', 'double-down': 'chevrons-down', 'double-left': 'chevrons-left', 'double-right': 'chevrons-right', pin: 'map-pin' };
// Symbols people know best inside a frame open with that one.
const FIRST = { alert: 'triangle', question: 'circle', info: 'circle', clock: 'circle' };

/** Maps an icon id to the symbol it shows and the frame around it, in the order the site offers them. Icons without a sibling are left out. */
export function shapes(ids) {
  const all = new Set(ids), groups = new Map();
  // up-arrow-badge shows arrow-up, and circle-turn-up shows turn-up.
  const plain = (s) => { const w = s.replace(/-arrow$/, ''); return ALONE[w] ?? [`arrow-${w}`, w].find((x) => all.has(x)) ?? w; };
  const add = (base, shape, id) => {
    if (!groups.has(base)) groups.set(base, new Map());
    const g = groups.get(base);
    if (g.has(shape)) throw new Error(`${id} and ${g.get(shape)} are both ${base} in the same shape: ${shape}`);
    g.set(shape, id);
  };
  const round = (s) => (s === 'dashed' ? 'dashed-circle' : s);
  for (const id of ids) {
    if (NOT.test(id)) continue;
    const end = END.exec(id), start = START.exec(id);
    if (KNOWN[id]) add(...KNOWN[id], id);
    else if (end) add(plain(end[1]), round(end[2]), id);
    else if (start) add(plain(start[2]), round(start[1]), id);
  }
  const out = new Map();
  for (const [base, g] of groups) {
    if (all.has(base) && !KNOWN[base]) add(base, 'plain', base);
    if (g.size < 2) continue;
    const order = [...new Set([FIRST[base], ...SHAPES])].filter((s) => g.has(s));
    for (const shape of order) out.set(g.get(shape), { base, shape, first: shape === order[0] });
  }
  return out;
}
