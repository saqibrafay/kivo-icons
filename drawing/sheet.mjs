// node drawing/sheet.mjs <out.png> <iconsDir> <columns> <ids...>   labeled review sheet: rounded, solid, sharp, duotone and 16 px
import fs from 'node:fs'; import sharp from 'sharp';
const [out, dir, cols, ...ids] = process.argv.slice(2), W = 212, H = 82, N = +cols;
const inner = (id, s, z, x, y) => { const t = fs.readFileSync(`${dir}/${id}/${s}.svg`, 'utf8'); return `<svg x="${x}" y="${y}" ` + t.slice(5).replace('width="24" height="24"', `width="${z}" height="${z}"`).replaceAll('currentColor', '#201a1c'); };
let b = '';
ids.filter((id) => fs.existsSync(`${dir}/${id}/duotone.svg`)).forEach((id, i) => { const x = (i % N) * W, y = Math.floor(i / N) * H; b += `<text x="${x + 4}" y="${y + 13}" font-size="12">${id}</text>${inner(id, 'rounded', 56, x + 2, y + 18)}${inner(id, 'solid', 56, x + 62, y + 18)}${inner(id, 'sharp', 30, x + 124, y + 16)}${inner(id, 'duotone', 30, x + 124, y + 48)}${inner(id, 'rounded', 16, x + 166, y + 22)}${inner(id, 'solid', 16, x + 166, y + 50)}`; });
const h = Math.ceil(ids.length / N) * H;
await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${N * W}" height="${h}" font-family="Arial"><rect width="100%" height="100%" fill="#fff"/>${b}</svg>`)).png().toFile(out);
