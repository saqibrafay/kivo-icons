// Draws the picture people see when a Kivo link is shared: npm run share-picture (needs Chrome; set CHROME to its path if it is elsewhere)
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { sampleTrack, EASINGS } from '../runtime/sample.js';

const read = (f) => readFileSync(f, 'utf8');
const bell = read('icons/bell/rounded.svg');
const motion = JSON.parse(read('motion/bell/ring.json'));
const total = readdirSync('icons').length.toLocaleString('en-US');
const pose = (p, width, opacity) => `<g stroke-width="${width}" opacity="${opacity}">${motion.parts.map((t) => {
  const d = bell.match(new RegExp(`<g id="${t.part}">([\\s\\S]*?)</g>`))[1];
  return `<g transform="rotate(${sampleTrack({ ...t, curve: EASINGS[t.ease] }, p)} ${t.pivot.join(' ')})">${d}</g>`;
}).join('')}</g>`;
const trails = [0.3, 0.36, 0.42, 0.48].map((p, i) => pose(p, 0.1, 0.75 - i * 0.12)).join('');
const font = pathToFileURL(resolve('node_modules/@fontsource-variable/dm-sans/files/dm-sans-latin-wght-normal.woff2'));
const html = `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:DM;src:url(${font});font-weight:100 1000}
*{margin:0;box-sizing:border-box}body{width:1200px;height:630px;overflow:hidden;background:#881C3B;color:#fff;font-family:DM;position:relative}
.logo{position:absolute;left:72px;top:68px;width:300px}
h1{position:absolute;left:68px;top:200px;font-size:112px;line-height:1.02;letter-spacing:-.04em;font-weight:700}
p{position:absolute;left:72px;bottom:72px;font-size:36px;line-height:1.35;color:#FFD9E3}
.art{position:absolute;left:620px;top:0;width:580px;height:630px}
</style><div class="logo">${read('brand/logo-white.svg').replace('width="641" height="144"', 'width="100%"')}</div>
<h1>Icons in<br>motion.</h1><p>${total} free icons in four styles<br>for every programming language</p>
<svg class="art" viewBox="0 0 580 630"><defs><pattern id="g" width="24.17" height="24.17" patternUnits="userSpaceOnUse" x="0" y="25"><path d="M24.17 0H0V24.17" fill="none" stroke="#fff" stroke-opacity=".1"/></pattern><linearGradient id="f"><stop offset="0" stop-color="#000"/><stop offset=".28" stop-color="#fff"/></linearGradient><mask id="m"><rect width="580" height="630" fill="url(#f)"/></mask></defs>
<rect width="580" height="630" fill="url(#g)" mask="url(#m)"/>
<svg x="10" y="40" width="540" height="540" viewBox="0 0 24 24" overflow="visible" fill="none" stroke="#FFC2D3" stroke-linecap="round" stroke-linejoin="round">${trails}<g stroke="#fff">${pose(0.12, 1.5, 1)}</g></svg></svg>`;
const dir = mkdtempSync(join(tmpdir(), 'kivo-share-'));
writeFileSync(join(dir, 'share.html'), html);
const out = resolve('apps/web/public/share.png');
execFileSync(process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files', '--force-device-scale-factor=1', `--user-data-dir=${join(dir, 'p')}`, '--window-size=1200,630', '--virtual-time-budget=2000', `--screenshot=${out}`, pathToFileURL(join(dir, 'share.html')).href], { stdio: 'ignore' });
console.log('Drawn', out);
