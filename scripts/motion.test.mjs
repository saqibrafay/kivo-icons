import test from 'node:test';
import assert from 'node:assert/strict';
import { loadSource } from './lib/source.mjs';
import { sampleMatrix, sampleTrack } from '../runtime/sample.js';

const motions = loadSource().icons.flatMap((i) => i.motions);
const IDENTITY = [1, 0, 0, 1, 0, 0];
const close = (a, b) => a.forEach((v, i) => assert.ok(Math.abs(v - b[i]) < 1e-9, `${a} vs ${b}`));

test('every motion starts and ends exactly at rest', () => {
  for (const m of motions) for (const t of m.parts) { close(sampleMatrix(t, 0), IDENTITY); close(sampleMatrix(t, 1), IDENTITY); }
});
test('rotation and scale keep their pivot fixed', () => {
  for (const m of motions) for (const t of m.parts.filter((p) => !p.property.startsWith('translate'))) for (let p = 0; p <= 1; p += 0.05) {
    const [a, b, c, d, e, f] = sampleMatrix(t, p), [x, y] = t.pivot;
    close([a * x + c * y + e, b * x + d * y + f], [x, y]);
  }
});
test('values are continuous, with no jumps between frames', () => {
  for (const m of motions) for (const t of m.parts) {
    const range = Math.max(...t.keyframes.map((k) => k.value)) - Math.min(...t.keyframes.map((k) => k.value));
    for (let i = 1; i <= 500; i++) assert.ok(Math.abs(sampleTrack(t, i / 500) - sampleTrack(t, (i - 1) / 500)) < range * 0.05);
  }
});
test('the clapper reaches its first swing after the bell does', () => {
  const [body, clapper] = motions.find((m) => m.id === 'ring').parts;
  const first = (t) => t.keyframes.reduce((a, b) => (b.value < a.value ? b : a)).at;
  assert.ok(first(clapper) > first(body));
});
test('the wallet card stays inside the 24 px canvas', () => {
  const [card] = motions.find((m) => m.id === 'card-slide').parts;
  for (let p = 0; p <= 1; p += 0.01) assert.ok(4.25 + sampleTrack(card, p) - 0.75 >= 0);
});
test('the clapper never swings into the bell rim', () => {
  // Past about 12 degrees of lag the clapper stroke touches the rim stroke.
  const [body, clapper] = motions.find((m) => m.id === 'ring').parts;
  for (let p = 0; p <= 1; p += 0.005) assert.ok(Math.abs(sampleTrack(body, p) - sampleTrack(clapper, p)) < 11, `lag too large at ${p.toFixed(3)}`);
});
