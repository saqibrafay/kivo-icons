// Draws the pictures in README.md and on the npm pages from the real icons and motions: npm run readme-art
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { EASINGS } from '../runtime/sample.js';

const out = 'brand/readme/';
mkdirSync(out, { recursive: true });
const read = (f) => readFileSync(f, 'utf8');
const inner = (id, style = 'rounded') => read(`icons/${id}/${style}.svg`).replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '').trim();
const line = 'fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"';
const place = (body, x, y, size, attrs = line) => `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="0 0 24 24" ${attrs}>${body}</svg>`;
const attrsOf = (id, style) => read(`icons/${id}/${style}.svg`).match(/^<svg[^>]*?viewBox="0 0 24 24"([^>]*)>/)[1].trim();
const save = (name, svg) => writeFileSync(out + name, svg.replace(/>\s+</g, '><') + '\n');

// 1. The banner: fifteen icons that move, each playing once per loop so a wave crosses the grid.
const order = ['wallet', 'bell', 'heart', 'message', 'cart', 'lock', 'call', 'download', 'trash', 'auto-rickshaw', 'bank-transfer', 'market-order', 'portfolio-allocation', 'prayer-beads', 'qibla-compass'];
const moving = readdirSync('motion');
if (order.some((id) => !moving.includes(id))) throw new Error('The banner shows an icon that has no motion');
const unit = { rotate: 'deg', scale: '', translateX: 'px', translateY: 'px' };
function moveTiles(ids, LOOP, STEP, spot) {
  const css = [];
  const tiles = ids.map((id, n) => {
    const file = readdirSync(`motion/${id}`)[0];
    const m = JSON.parse(read(`motion/${id}/${file}`));
    if (n * STEP + m.duration > LOOP) throw new Error(`${id} does not finish inside the loop`);
    const over = m.overrides?.rounded ?? {};
    const animated = [...new Set(m.parts.map((p) => p.part))];
    const body = inner(id).replace(/<g id="([^"]+)">([\s\S]*?)<\/g>/g, (_, part, paths) => {
      const o = over[part];
      let shapes = o?.paths ? o.paths.map((d) => `<path d="${d}"/>`).join('') : paths;
      if (!animated.includes(part)) return `<g>${shapes}</g>`;
      m.parts.forEach((t, k) => {
        if (t.part !== part) return;
        const name = `m${n}_${k}`;
        const value = (v) => `transform:${t.property}(${v}${unit[t.property]})`;
        const start = n * STEP;
        const at = (a) => +(((start + a * m.duration) / LOOP) * 100).toFixed(3);
        const rest = t.keyframes[0].value;
        css.push(`@keyframes ${name}{${start ? `0%{${value(rest)}}` : ''}${t.keyframes.map((f) => `${at(f.at)}%{${value(f.value)}}`).join('')}100%{${value(t.keyframes.at(-1).value)}}}`);
        css.push(`.${name}{animation:${name} ${LOOP}ms cubic-bezier(${EASINGS[t.ease].join()}) infinite;transform-origin:${t.pivot[0]}px ${t.pivot[1]}px}`);
        shapes = `<g class="${name}">${shapes}</g>`;
      });
      return o?.clip ? `<clipPath id="c${n}${part}"><path d="${o.clip}"/></clipPath><g clip-path="url(#c${n}${part})">${shapes}</g>` : `<g>${shapes}</g>`;
    });
    return place(body, ...spot(n));
  });
  return { tiles: tiles.join(''), style: `<style>${css.join('')}@media (prefers-reduced-motion:reduce){*{animation:none!important}}</style>` };
}
const banner = moveTiles(order, 6000, 300, (n) => [626 + (n % 5) * 122, 62 + Math.floor(n / 5) * 122, 84]);
const logo = read('brand/logo-white.svg').replace(/<svg[^>]*>/, '<svg x="64" y="165" width="490" height="110" viewBox="131 369 1282 288">');
save('banner.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 440" color="#FFC2D3" role="img" aria-label="Kivo Icons, with fifteen moving icons">
${banner.style}
<rect width="1280" height="440" rx="28" fill="#881C3B"/>${logo}${banner.tiles}</svg>`);

// 2. The same six icons in each style. 3. A wall of icons from every part of the library.
const six = ['home', 'camera', 'shopping-bag', 'trophy', 'tree', 'calendar'];
const wall = [...new Set([...Object.values(JSON.parse(read('apps/web/src/nav.json'))).flatMap((g) => Object.values(g)), 'rocket', 'umbrella', 'guitar', 'bicycle', 'pizza', 'globe', 'key', 'gift', 'headphones', 'butterfly', 'mountain', 'coffee', 'airplane', 'book-open', 'fish', 'robot', 'microscope', 'clock', 'train', 'cactus'])]
  .filter((id) => { try { read(`icons/${id}/rounded.svg`); return true; } catch { return false; } }).slice(0, 64);
if (wall.length < 64) throw new Error(`The wall needs 64 icons, found ${wall.length}`);
for (const [theme, ink] of [['light', '#881C3B'], ['dark', '#FFA9BF']]) {
  for (const style of ['rounded', 'sharp', 'solid', 'duotone'])
    save(`${style}-${theme}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 136" color="${ink}">${six.map((id, i) => place(inner(id, style), 12 + (i % 3) * 66, 8 + Math.floor(i / 3) * 68, 44, attrsOf(id, style))).join('')}</svg>`);
  save(`wall-${theme}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 330" color="${theme === 'light' ? '#251D20' : '#FBF5F7'}">${wall.map((id, i) => place(inner(id), 18 + (i % 16) * 80, 20 + Math.floor(i / 16) * 82, 44)).join('')}</svg>`);
}

// 4. Pictures for the npm pages. npm has light and dark pages but no reliable way to swap pictures, so each has its own background.
const card = (w, h, label, body, fill = '#FFE9EF', ink = '#881C3B') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" color="${ink}" role="img" aria-label="${label}"><rect width="${w}" height="${h}" rx="28" fill="${fill}"/>${body}</svg>`;
save('npm-styles.svg', card(1280, 330, 'The same six icons in rounded, sharp, solid and duotone', ['rounded', 'sharp', 'solid', 'duotone'].map((style, c) => {
  const x = 40 + c * 310;
  return six.map((id, i) => place(inner(id, style), x + 10 + (i % 3) * 86, 42 + Math.floor(i / 3) * 92, 60, attrsOf(id, style))).join('')
    + `<text x="${x + 126}" y="282" text-anchor="middle" font-family="system-ui,-apple-system,'Segoe UI',sans-serif" font-size="26" font-weight="600" fill="currentColor">${style[0].toUpperCase() + style.slice(1)}</text>`;
}).join('')));
const all = moveTiles(moving, 8000, 90, (n) => [44 + (n % 13) * 94, 40 + Math.floor(n / 13) * 92, 56]);
save('npm-motion.svg', card(1280, 80 + Math.ceil(moving.length / 13) * 92 - 36, `All ${moving.length} animated icons, moving`, all.style + all.tiles, '#881C3B', '#FFC2D3'));
save('npm-wall.svg', card(1280, 330, 'Sixty-four Kivo icons', wall.map((id, i) => place(inner(id), 18 + (i % 16) * 80, 20 + Math.floor(i / 16) * 82, 44)).join('')));
console.log(`README pictures drawn: ${order.length} moving icons in the banner, ${wall.length} on the wall`);
