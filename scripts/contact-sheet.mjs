// Renders every drawing at 16, 20, 24 and 32 px on light and dark, plus a large view, for design review.
import fs from 'node:fs';
import sharp from 'sharp';
const STYLES = ['rounded', 'sharp', 'solid', 'duotone'];
// Versions such as bell-plus reuse a drawing shown here. Name icons on the command line to see others.
const change = (n) => JSON.parse(fs.readFileSync(`icons/${n}/meta.json`, 'utf8')).credits[0].change;
const all = process.argv.length > 2 ? process.argv.slice(2) : fs.readdirSync('icons').filter((n) => change(n) !== 'action-variant');
const PAGE = 150;
for (let page = 0; page * PAGE < all.length; page++) {
const names = all.slice(page * PAGE, (page + 1) * PAGE), tag = String(page + 1).padStart(2, '0');
const tint = (svg, c, s) => svg.replace('width="24" height="24"', `width="${s}" height="${s}"`).replaceAll('currentColor', c);
fs.mkdirSync('review', { recursive: true });
const png = (n, st, c, s) => sharp(Buffer.from(tint(fs.readFileSync(`icons/${n}/${st}.svg`, 'utf8'), c, s))).png().toBuffer();
const COLS = 15, bands = Math.ceil(names.length / COLS);
const place = (i) => [i % COLS, Math.floor(i / COLS)];
{
  const c = 120;
  const layers = await Promise.all(STYLES.flatMap((st, y) => names.map(async (n, i) => {
    const [col, band] = place(i);
    return { input: await png(n, st, '#251d20', 96), left: col * c + 12, top: (band * 4 + y) * c + 12 };
  })));
  await sharp({ create: { width: COLS * c, height: bands * 4 * c, channels: 3, background: '#fff' } }).composite(layers).png().toFile(`review/large-${tag}.png`);
}
for (const [theme, bg, fg] of [['light', '#ffffff', '#251d20'], ['dark', '#171318', '#fbf5f7']]) {
  const w = 44, sizes = [16, 20, 24, 32], rows = STYLES.length * sizes.length;
  const layers = await Promise.all(STYLES.flatMap((st, a) => sizes.flatMap((s, b) => names.map(async (n, i) => {
    const [col, band] = place(i);
    return { input: await png(n, st, fg, s), left: col * w + ((w - s) >> 1), top: (band * rows + a * sizes.length + b) * w + ((w - s) >> 1) };
  }))));
  const buf = await sharp({ create: { width: COLS * w, height: bands * rows * w, channels: 3, background: bg } }).composite(layers).png().toBuffer();
  await sharp(buf).resize(COLS * w * 2, null, { kernel: 'nearest' }).toFile(`review/sizes-${theme}-${tag}.png`);
}
}
