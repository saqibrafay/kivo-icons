// Renders the artwork on a larger sheet and looks for ink outside the 24 px canvas.
import test from 'node:test';
import assert from 'node:assert/strict';
import sharp from 'sharp';
import { loadSource, STYLES } from './lib/source.mjs';
import { toSvg } from './lib/render.mjs';
import { sampleMatrix } from '../runtime/sample.js';

const { icons } = loadSource();
const PAD = 4, SCALE = 5, W = (24 + PAD * 2) * SCALE;

async function spill(svg) {
  const sheet = svg.replace(/width="24" height="24" viewBox="0 0 24 24"/, `width="${W}" height="${W}" viewBox="${-PAD} ${-PAD} ${24 + PAD * 2} ${24 + PAD * 2}"`);
  const data = await sharp(Buffer.from(sheet)).ensureAlpha().extractChannel(3).raw().toBuffer();
  let ink = 0;
  for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) {
    const inside = x >= PAD * SCALE && x < W - PAD * SCALE && y >= PAD * SCALE && y < W - PAD * SCALE;
    if (!inside && data[y * W + x] > 40) ink++;
  }
  return ink;
}

function pose(icon, m, p) {
  const parts = icon.variants.rounded.map((part) => ({ ...part, paths: m.overrides?.rounded?.[part.id]?.paths.map((d) => ({ d })) ?? part.paths }));
  let svg = toSvg(parts, 'rounded', { color: '#000' });
  for (const t of m.parts) {
    const clip = m.overrides?.rounded?.[t.part]?.clip;
    svg = svg.replace(new RegExp(`<g id="${t.part}">(.*?)</g>`), (_, body) => `<g${clip ? ' clip-path="url(#c)"' : ''}><g transform="matrix(${sampleMatrix(t, p).join(' ')})">${body}</g></g>${clip ? `<clipPath id="c"><path d="${clip}"/></clipPath>` : ''}`);
  }
  return svg;
}

const each = async (list, job) => { const out = []; for (let i = 0; i < list.length; i += 128) out.push(...await Promise.all(list.slice(i, i + 128).map(job))); return out.filter(Boolean); };

test('every drawing stays inside the 24 px canvas', async () => {
  assert.deepEqual(await each(icons.flatMap((i) => STYLES.map((s) => [i, s])), async ([i, s]) => (await spill(toSvg(i.variants[s], s, { color: '#000' }))) && `${i.id}/${s}`), []);
});
test('no motion leaves the canvas at any of 25 poses', async () => {
  const bad = (await Promise.all(icons.flatMap((i) => i.motions.flatMap((m) => Array.from({ length: 25 }, async (_, k) => (await spill(pose(i, m, k / 24))) && `${i.id}/${m.id} at ${k}/24`))))).filter(Boolean);
  assert.deepEqual(bad, []);
});
test('no solid drawing is nearly empty or a plain block', async () => {
  assert.deepEqual(await each(icons, async (i) => {
    const d = await sharp(Buffer.from(toSvg(i.variants.solid, 'solid', { color: '#000', size: 48 }))).ensureAlpha().extractChannel(3).raw().toBuffer();
    const fill = d.reduce((n, v) => n + v, 0) / 255 / d.length;
    return !(fill > 0.05 && fill < 0.75) && `${i.id} covers ${(fill * 100).toFixed(0)}%`;
  }), []);
});
test('no two icons look the same', async () => {
  // Slightly blurred 24 px renders. Real neighbours such as two clock times differ by 5% of their ink or more.
  const px = [];
  await each(icons, async (i) => { const d = await sharp(Buffer.from(toSvg(i.variants.rounded, 'rounded', { color: '#000', size: 48 }))).ensureAlpha().extractChannel(3).resize(24).raw().toBuffer(); px.push({ id: i.id, d, ink: d.reduce((a, b) => a + b, 0) }); });
  const same = [];
  // Sorted by ink, so the search for each icon stops at the first one that has too much more of it.
  px.sort((a, b) => a.ink - b.ink);
  for (let a = 0; a < px.length; a++) for (let b = a + 1; b < px.length; b++) {
    const limit = 0.025 * px[a].ink;
    if (px[b].ink - px[a].ink > limit) break;
    let diff = 0;
    for (let k = 0; k < 576 && diff <= limit; k++) diff += Math.abs(px[a].d[k] - px[b].d[k]);
    if (diff <= limit) same.push(`${px[a].id} = ${px[b].id}`);
  }
  assert.deepEqual(same, []);
});
