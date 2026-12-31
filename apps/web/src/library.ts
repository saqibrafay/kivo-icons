import type { Variant } from '@kivo-icons/react';
import site from './generated/site.json';

export interface Track { part: string; property: string; pivot: number[]; ease: string; curve: number[]; keyframes: { at: number; value: number }[] }
export interface Motion { id: string; name: string; description: string; duration: number; styles: string[]; parts: Track[]; overrides?: Record<string, Record<string, { paths: string[]; clip?: string }>> }
/** `version` marks an icon put together from a frame or an action sign. `pack` names the file its drawing travels in.
 * Icons with the same `base` show one symbol in different frames; `shape` is the frame. */
export interface Icon { id: string; component: string; category: string; aliases: string[]; rtl: string; motions: Motion[]; credit: string; version?: number; pack?: number; base?: string; shape?: string }
interface Zip { url: string; bytes: number }
/** What every page needs: counts, downloads and the icons the landing page shows. The full list loads with the library page. */
export const library = site as unknown as { version: string; scope: string; assetPrefix: string; zips: Record<'svg' | 'svg-fixed-color' | 'png' | 'android', Zip>; total: number; categories: { name: string; count: number }[]; wall: string[]; icons: Icon[] };
export const STYLES: Variant[] = ['rounded', 'sharp', 'solid', 'duotone'];
/** The npm page of one package. */
// Company logos belong to their owners, so the library has none. A search for one says where to look instead.
export const LOGOS = 'https://simpleicons.org/';
const COMPANIES = new Set('logo logos brand brands github gitlab google gmail chrome android whatsapp facebook meta instagram messenger threads twitter youtube tiktok snapchat telegram discord slack linkedin pinterest reddit chatgpt openai claude anthropic gemini copilot microsoft windows amazon aws netflix spotify figma adobe photoshop dribbble behance notion zoom paypal stripe visa mastercard uber airbnb shopify wordpress vercel netlify docker react nodejs npm python javascript typescript linux ubuntu firefox samsung nike tesla'.split(' '));
export const asksForLogo = (query: string) => query.toLowerCase().split(/\s+/).some((w) => COMPANIES.has(w));
export const npm = (id: string) => `https://www.npmjs.com/package/${library.scope}/${id}`;
export const mb = (z: Zip) => `${(z.bytes / 1048576).toFixed(0)} MB`;

/** Other words people type for the same thing. Tried only when the word itself finds nothing in an icon. */
// Words that mean the same to someone searching. A word may sit in several rows.
const SAME = new Map<string, Set<string>>();
for (const row of `
plus add create new insert added
minus remove subtract delete
x cancel close remove clear blocked delete error
check done tick verified validation validated approve checkmark mark success complete accept valid payment-success authorized complete
trash delete bin waste
bell notification reminder
gear setting cog preference configuration cog configure config
heart favourite favorite love like
cart trolley
lock secure locked security
unlock unlocked
eye view visible preview
mail email envelope
chat bubble comment message conversation
user account profile person member
users team group people multiple
picture image photo
music song audio
phone call telephone
smartphone mobile cell phone
monitor computer desktop screen
processor cpu chip
chart analytics graph statistics
bolt lightning energy zap flash electric
sparkles spark sparkle ai
home house
package parcel box
delivery shipping truck shipment
alert exclamation warning danger
question help unknown faq
search find lookup
edit pen pencil write edited pen
download save
refresh reload sync rotate reset restore repeat update cw ccw clockwise
link url chain
graduation mortarboard graduate
store shop market
money cash payment currency
invoice bill receipt
calendar date schedule
clock time
off slash disabled disconnected offline mute no not
film movie cinema
halal permissible
file document paper
circle round ring
square box
left back backward previous reply undo
right forward next
up upload export outgoing outcome sent send share output unarchive increase
down download import incoming income receive received input archive decrease
dots more ellipsis typing
expand extend enlarge
shrink collapse reduce minimize
dashed dash fading dotted
horizontal row
vertical column
double two multiple duplicate
bookmark favorite favourite saved
lock padlock
location pin place locate gps
globe global earth world web internet
browser web website
folder directory
book notebook library
point pointing pointer
hand hands
scan recognition vision
face emoji smile
microphone mic voice speech
volume sound audio speaker
television tv
grid dashboard
chart-bars columns column bars
align justify
distribute space spacing
text paragraph type
list bullet
sort arrange sorting order
quote quotation
bitcoin crypto
clock delay pending waiting timer
chart evaluation data trend report
wallet card
triangle alert
hexagon polygon
eye see look
block blocked banned ban forbidden
drag move
mouse cursor pointer
loading progress loader spinner
robot bot robotic
mind brain intelligence
shield protection security secured safe
cloud storage
swap transfer exchange switch transaction conversion
code programming program developer script
sync connected connect connection
clothes dress
workout exercise fitness gym
seat chair
`.trim().split('\n')) { const all = row.split(' '); for (const w of all) SAME.set(w, new Set([...(SAME.get(w) ?? []), ...all])); }
const words = (s: string) => s.toLowerCase().split(/[\s-]+/).filter(Boolean);
/** 0 is the best match, -1 is none. Every word must match the name, an alias or the category. */
export function rank(icon: Icon, query: string) {
  const q = words(query), id = icon.id.split('-');
  let score = icon.version ? 1 : 0;
  for (const w of q) {
    const one = w.length > 4 ? w.replace(/s$/, '') : w;
    if (id.includes(w) || id.includes(one)) continue;
    if (id.some((x) => x.startsWith(one))) score += 2;
    else if (icon.aliases.some((a) => words(a).includes(w) || words(a).includes(one))) score += 3;
    // The middle of a word counts only in the name: "boat" finds sailboat, but "riyal" must not find nariyal, a search word for coconut.
    else if (one.length > 3 && (icon.id.includes(one) || icon.aliases.some((a) => words(a).some((x) => x.startsWith(one))))) score += 6;
    else if (icon.category.toLowerCase().includes(one)) score += 9;
    else if (id.some((x) => (SAME.get(one) ?? SAME.get(w))?.has(x))) score += 4;
    else return -1;
  }
  return score + (icon.id === q.join('-') ? 0 : 0.5);
}
/** For a search nothing answers in full: the icons that answer most of its words, best first. */
export function closest(list: Icon[], query: string) {
  const q = [...new Set(words(query))];
  if (q.length < 2) return [];
  const all = list.map((i) => { let hits = 0, sum = 0; for (const w of q) { const r = rank(i, w); if (r >= 0) { hits++; sum += r; } } return { i, hits, sum }; });
  const most = Math.max(0, ...all.map((x) => x.hits));
  return most * 2 < q.length ? [] : all.filter((x) => x.hits === most).sort((a, b) => a.sum - b.sum).slice(0, 48).map((x) => x.i);
}
export const title = (id: string) => (id[0].toUpperCase() + id.slice(1)).replaceAll('-', ' ').replace(/^(Qr|Iban)\b/, (w) => w.toUpperCase()).replace(/ qr$/, ' QR');
