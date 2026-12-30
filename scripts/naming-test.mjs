// Builds naming-test/icon-naming-test.html (for testers) and naming-test/results.html (names every icon).
import fs from 'node:fs';
import crypto from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { loadSource } from './lib/source.mjs';
import { toSvg } from './lib/render.mjs';

// [right answers, close answers, which background question matters: 0 India, 1 Muslim practices]
export const ANSWERS = {
  'bank-transfer': ['transfer|send money|neft|imps|rtgs|remit|wire', 'bank'],
  beneficiary: ['benefici|payee|recipient|receiver|add (a )?(person|contact|user|friend)', 'person|user|contact|account|profile'],
  'fund-statement': ['statement|report', 'chart|graph|document|invest|fund|analy'],
  'identity-verification': ['kyc|verif|identi|aadha+r|\\bid\\b', 'card|profile|user'],
  'market-order': ['stock|trad(e|ing)|candle|market|share', 'chart|graph|invest'],
  'portfolio-allocation': ['portfolio|allocat|pie|asset', 'chart|graph|analy|invest|budget'],
  'recurring-investment': ['\\bsip\\b|recurr|auto.?invest|(repeat|regular|monthly).*invest', 'invest|growth|refresh|chart|graph'],
  wallet: ['wallet|purse|batua', 'money|cash|pay'],
  'auto-rickshaw': ['\\bauto\\b|ric?k?sha|tuk', 'vehicle|transport|taxi|cab|ride', 0],
  'local-train': ['train|metro|rail|subway', 'tram|transport|station', 0],
  'qr-payment': ['(qr|scan).*(pay|upi|rupee|money)|(pay|upi|rupee|money).*(qr|scan)', 'qr|scan|pay|upi', 0],
  'rupee-refund': ['refund|cash ?back|return|reversal|money back', 'rupee|money|pay', 0],
  'rupee-request': ['request|ask|collect|demand', 'rupee|money|pay|message|chat', 0],
  'tiffin-carrier': ['tiffin|dabba|lunch', 'food|meal|container', 0],
  ablution: ['w[ua][dzj]h?u|vaz[uo]o?|ablution', 'tap|water|wash|faucet', 1],
  iftar: ['i[fh]?f?ta+r|break.*fast|fast.*break|roza', 'ramad|ramz|fasting|moon|food|suhoor|sehri', 1],
  'prayer-beads': ['tasb|bead|misbaha|rosary|\\bmala\\b|[dz]h?ikr', 'pray|worship', 1],
  'prayer-mat': ['(prayer|namaz|salah).*(mat|rug|carpet)|musall?a|ja+.?nama+z|sajjada', 'pray|namaz|salah|mosque|masjid|mihrab|\\bmat\\b|\\brug\\b|carpet', 1],
  'qibla-compass': ['[qk]ibla|ka+ba|mecca|makka', 'compass|direction|navigat|pray', 1],
  zakat: ['zaka|charit|donat|sadaq|alms', 'giv|money|coin|pay|help', 1],
  // Everyday icons. If someone misses these, read the rest of their answers with care.
  search: ['search|find|look|magnif|zoom', ''],
  trash: ['trash|delete|bin|garbage|remove|dustbin', ''],
  lock: ['lock|secur|password|privat', ''],
  calendar: ['calend[ae]r|date|schedul|event', ''],
};

export function build() {
  const { icons } = loadSource();
  const picked = Object.keys(ANSWERS).map((id) => icons.find((i) => i.id === id) ?? (() => { throw new Error(`No icon ${id}`); })());
  const svg = (i) => toSvg(i.variants.rounded, 'rounded').trim().replace(/<g id="[^"]*">/g, '<g>').replace('<svg ', '<svg aria-hidden="true" ');
  const version = crypto.createHash('sha256').update(picked.map(svg).join()).digest('hex').slice(0, 8);
  // Codes say nothing about the icon, and their order does not follow the list above.
  const coded = picked.map((i) => [`k${crypto.createHash('sha256').update(version + i.id).digest('hex').slice(0, 5)}`, i]).sort(([a], [b]) => (a < b ? -1 : 1));
  const font = fs.readFileSync('node_modules/@fontsource-variable/dm-sans/files/dm-sans-latin-wght-normal.woff2').toString('base64');
  const name = (id) => (id.replaceAll('-', ' ').replace(/^./, (c) => c.toUpperCase())).replace('Qr ', 'QR ');
  const fill = (file, data) => fs.readFileSync(`naming-test/templates/${file}`, 'utf8')
    .replace('/*FONT*/', () => `/* DM Sans, SIL Open Font License 1.1 */ @font-face { font-family: 'DM Sans Variable'; font-weight: 100 1000; font-display: swap; src: url(data:font/woff2;base64,${font}) format('woff2'); }`)
    .replace('/*TOKENS*/', () => fs.readFileSync('brand/tokens.css', 'utf8').replace(/\/\*.*?\*\//gs, ''))
    .replace('/*DATA*/', () => JSON.stringify(data).replaceAll('</script', '<\\/script'));
  return {
    'icon-naming-test.html': fill('test.html', { version, icons: Object.fromEntries(coded.map(([k, i]) => [k, svg(i)])) }),
    'results.html': fill('results.html', { version, icons: Object.fromEntries(coded.map(([k, i]) => { const [right, close, know] = ANSWERS[i.id]; return [k, { name: name(i.id), svg: svg(i), right, close, know }]; })) }),
  };
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) for (const [f, html] of Object.entries(build())) { fs.writeFileSync(`naming-test/${f}`, html); console.log(`naming-test/${f}`, Math.round(html.length / 1024), 'KB'); }
