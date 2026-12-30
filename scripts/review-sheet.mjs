// Numbered, labeled sheet of every icon in all four styles, for picking out drawings to redo.
import fs from 'node:fs';
import sharp from 'sharp';
import { loadSource, STYLES } from './lib/source.mjs';
import { toSvg } from './lib/render.mjs';

const { icons } = loadSource();
const ORDER = JSON.parse(fs.readFileSync('schema/icon.schema.json', 'utf8')).properties.category.enum;
const COLS = 4, CW = 400, CH = 124, W = COLS * CW + 40;
fs.mkdirSync('review', { recursive: true });
let n = 0;
// One sheet per category.
for (const c of ORDER) {
  let y = 20, body = '';
  const group = icons.filter((i) => i.category === c);
  body += `<text x="24" y="${y + 34}" font-size="28" font-weight="700" fill="#881c3b">${c}</text>`;
  y += 52;
  group.forEach((icon, k) => {
    const x = 20 + (k % COLS) * CW, top = y + Math.floor(k / COLS) * CH;
    body += `<rect x="${x + 4}" y="${top}" width="${CW - 12}" height="${CH - 10}" rx="12" fill="#fff" stroke="#e8dfd6"/>`;
    body += `<text x="${x + 18}" y="${top + 26}" font-size="18" fill="#251d20">${++n}. ${icon.id.replaceAll('-', ' ')}</text>`;
    STYLES.forEach((s, j) => { body += `<g transform="translate(${x + 24 + j * 92} ${top + 40})">${toSvg(icon.variants[s], s, { color: '#251d20', size: 64 })}</g>`; });
  });
  y += Math.ceil(group.length / COLS) * CH + 16;
  await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${y}" font-family="Segoe UI, Arial, sans-serif"><rect width="100%" height="100%" fill="#fbf7ef"/>${body}</svg>`), { unlimited: true }).png().toFile(`review/${c.toLowerCase().replaceAll(' ', '-')}.png`);
}
console.log(`${n} icons, one sheet per category in review/`);
