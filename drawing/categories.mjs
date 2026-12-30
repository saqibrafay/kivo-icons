// Reads categories.txt and answers: which category does this icon belong to?
import fs from 'node:fs';

const whole = new Map(), own = new Map(), wild = [];
for (const line of fs.readFileSync('drawing/categories.txt', 'utf8').split(/\r?\n/)) {
  if (!line.trim() || line[0] === '#') continue;
  const move = line.match(/^(.+?) > (.+)$/);
  if (move) { whole.set(move[1], move[2].trim()); continue; }
  const [, category, ids] = line.match(/^(.+?) : (.*)$/);
  for (const id of ids.trim().split(/\s+/)) {
    if (id.includes('*')) wild.push([new RegExp(`^${id.replaceAll('*', '.*')}$`), category]);
    else if (own.has(id)) throw new Error(`categories.txt: ${id} is listed twice`);
    else own.set(id, category);
  }
}
export const listed = [...own.keys()];

/** `now` is the category it was drawn under, `base` the icon it is a version of. */
export function categoryOf(id, now, base) {
  if (own.has(id)) return own.get(id);
  if (base && own.has(base)) return own.get(base);
  // Patterns only sort out the older sets, which still carry an old group name.
  if (whole.has(now) || now === 'Shapes and symbols') { const hit = wild.find(([re]) => re.test(base && !['family', 'glyph'].includes(base) ? base : id)); if (hit) return hit[1]; }
  return whole.get(now) ?? now;
}
