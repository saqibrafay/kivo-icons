// Builds one page for judging new drawings: node drawing/review-page.mjs <out.html> <samples dir> <set name>...
import fs from 'node:fs';
const [, , out, samples, ...sets] = process.argv;
const STYLES = ['rounded', 'sharp', 'solid', 'duotone'];
const svg = (f) => fs.readFileSync(f, 'utf8').replace(/<\?xml.*?\?>/, '').replace(/ id="[^"]*"/g, '').replace(/ (width|height)="24"/g, '').replace(/>\s+</g, '><').trim();
const name = (id) => id[0].toUpperCase() + id.slice(1).replaceAll('-', ' ');
const groups = sets.map((s) => ({ set: s, ids: [...fs.readFileSync(`drawing/sets/${s}.txt`, 'utf8').matchAll(/^([a-z][a-z0-9-]*)<? = /gm)].map((m) => m[1]).filter((id) => fs.existsSync(`icons/${id}`)) }));
const redrawn = fs.existsSync('review/redrawn.txt') ? fs.readFileSync('review/redrawn.txt', 'utf8').trim().split(/\s+/) : [];
for (const g of groups) g.ids = g.ids.filter((id) => !redrawn.includes(id));
if (redrawn.length) groups.unshift({ set: 'redrawn', ids: redrawn });
const total = groups.reduce((n, g) => n + g.ids.length, 0);
const titles = { redrawn: 'Redrawn for you', everyday: 'Newest drawings', subjects: 'Missing subjects' };
const tile = (id) => `<button type="button" class="tile" aria-pressed="false" data-id="${id}"><span class="four">${STYLES.map((s) => svg(`icons/${id}/${s}.svg`)).join('')}</span><b>${name(id)}</b></button>`;
const sample = (id) => `<li><b>${name(id)}</b><div class="pairs">${[[`icons/${id}/solid.svg`, 'Solid'], [`${samples}/${id}/sharp-solid.svg`, 'Sharp solid'], [`icons/${id}/duotone.svg`, 'Duotone'], [`${samples}/${id}/sharp-duotone.svg`, 'Sharp duotone']].map(([f, t]) => `<figure>${svg(f)}<figcaption>${t}</figcaption></figure>`).join('')}</div></li>`;
const sharp = fs.readdirSync(samples).filter((d) => fs.existsSync(`${samples}/${d}/sharp-solid.svg`) && fs.existsSync(`${samples}/${d}/sharp-duotone.svg`));
fs.writeFileSync(out, `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<title>Kivo icon review</title>
<meta name="claude:search" content="A review page for new icons. It shows ${total} new drawings in four styles, lets a person tap the weak ones and copy their names, and compares ${sharp.length} samples of two sharp styles with today's solid and duotone.">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;700&display=swap">
<style>
:root{color-scheme:light dark;--bg:light-dark(#faf6f0,#171317);--card:light-dark(#fff,#221c22);--ink:light-dark(#251d20,#f6eef0);--soft:light-dark(#6b5d62,#bdaeb4);--line:light-dark(#e7dcd8,#3a3038);--act:light-dark(#8a1c3b,#f0a3b8);--on:light-dark(#fff,#2a0d17);--tint:light-dark(#f9e4e9,#43212d)}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}html{scroll-padding-top:84px}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.5 "DM Sans",system-ui,sans-serif;overflow-x:clip}
header,main{max-width:1240px;margin:auto;padding:0 20px}header{padding-block:36px 20px}
h1{font-size:clamp(32px,5vw,48px);line-height:1.05;letter-spacing:-.02em;margin:0 0 12px}h2{font-size:26px;margin:44px 0 4px}p{margin:0;max-width:64ch;color:var(--soft)}
nav{display:flex;flex-wrap:wrap;gap:8px;margin-top:20px}nav a{display:flex;align-items:center;min-height:44px;padding:0 16px;border-radius:12px;background:var(--card);border:1px solid var(--line);color:inherit;text-decoration:none;font-weight:700}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:10px;margin-top:18px;padding:0;list-style:none}
.tile{font:inherit;color:inherit;text-align:start;cursor:pointer;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:16px;display:grid;gap:12px}
.tile[aria-pressed=true]{background:var(--tint);border-color:var(--act);box-shadow:inset 0 0 0 1px var(--act)}.tile[aria-pressed=true] b::after{content:" (weak)";color:var(--act)}
.four{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}.four svg{width:100%;max-width:40px}
b{font-size:15px}svg{display:block}:focus-visible{outline:3px solid var(--act);outline-offset:2px}
#sharp .grid{grid-template-columns:repeat(auto-fill,minmax(300px,1fr))}#sharp li{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:16px}
.pairs{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:12px}figure{margin:0;display:grid;justify-items:center;gap:8px}figure svg{width:44px;height:44px}figure:nth-child(even){color:var(--act)}figcaption{font-size:13px;line-height:1.25;color:var(--soft);text-align:center}
.bar{position:sticky;top:0;z-index:2;background:var(--bg);border-bottom:1px solid var(--line)}.bar>div{max-width:1240px;margin:auto;padding:10px 20px;display:flex;flex-wrap:wrap;align-items:center;gap:10px}.bar b{flex:1}
.bar button{font:inherit;font-weight:700;min-height:44px;padding:0 18px;border-radius:12px;border:1px solid var(--line);background:var(--card);color:inherit;cursor:pointer}.bar #copy{background:var(--act);color:var(--on);border:0}.bar button:disabled{opacity:.45;cursor:default}
#list{display:none;width:100%;font:inherit;padding:10px;border-radius:12px}footer{height:64px}
@media(max-width:600px){.grid{grid-template-columns:repeat(2,minmax(0,1fr))}#sharp .grid{grid-template-columns:minmax(0,1fr)}.tile{padding:12px}.four{grid-template-columns:repeat(2,1fr);justify-items:center}}
</style></head><body>
<header><h1>Tap the icons that look weak</h1><p>${total} new drawings, each shown as rounded, sharp, solid and duotone. Copy the names you marked and paste them in the chat. The sharp samples are at the end.</p>
<nav>${groups.map((g) => `<a href="#${g.set}">${titles[g.set] ?? name(g.set)} (${g.ids.length})</a>`).join('')}<a href="#sharp">Sharp samples (${sharp.length})</a></nav></header>
<div class="bar"><div><b id="count" role="status">None marked</b><button type="button" id="clear" disabled>Clear</button><button type="button" id="copy" disabled>Copy names</button><textarea id="list" readonly rows="2" aria-label="Marked names"></textarea></div></div>
<main>${groups.map((g) => `<section id="${g.set}"><h2>${titles[g.set] ?? name(g.set)}</h2><div class="grid">${g.ids.map(tile).join('')}</div></section>`).join('')}
<section id="sharp"><h2>Sharp samples</h2><p>Samples only. The two new styles are in color, next to the solid and duotone you have now.</p><ul class="grid">${sharp.map(sample).join('')}</ul></section></main><footer></footer>
<script>{
const $=(i)=>document.getElementById(i),tiles=[...document.querySelectorAll('.tile')],KEY='kivo-review';let on=new Set();
try{on=new Set(JSON.parse(localStorage.getItem(KEY)||'[]'))}catch{}
const ids=()=>tiles.map(t=>t.dataset.id).filter(i=>on.has(i));
const draw=()=>{for(const t of tiles)t.setAttribute('aria-pressed',on.has(t.dataset.id));const n=ids().length;$('count').textContent=n?n+' marked':'None marked';$('copy').disabled=$('clear').disabled=!n;$('copy').textContent='Copy names';$('list').style.display='none';try{localStorage.setItem(KEY,JSON.stringify([...on]))}catch{}};
for(const t of tiles)t.onclick=()=>{const i=t.dataset.id;on.has(i)?on.delete(i):on.add(i);draw()};
$('clear').onclick=()=>{on.clear();draw()};
$('copy').onclick=async()=>{const s='Redraw these: '+ids().join(', ');try{await navigator.clipboard.writeText(s);$('copy').textContent='Copied'}catch{$('list').value=s;$('list').style.display='block';$('list').select()}};
draw()}</script></body></html>`);
console.log(`${total} drawings, ${sharp.length} sharp samples, ${(fs.statSync(out).size / 1e6).toFixed(1)} MB`);
