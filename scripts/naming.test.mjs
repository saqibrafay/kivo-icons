import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { loadSource } from './lib/source.mjs';
import { ANSWERS, build } from './naming-test.mjs';

const pages = build();
test('the naming test pages match the current drawings', () => {
  for (const [f, html] of Object.entries(pages)) assert.equal(fs.readFileSync(`naming-test/${f}`, 'utf8'), html, `Run npm run naming-test: ${f} is out of date`);
});
test('the tester page never gives an answer away', () => {
  const data = pages['icon-naming-test.html'].match(/const DATA = (.*);/)[1];
  assert.doesNotMatch(data, /id=|class=|title/);
  for (const i of loadSource().icons.filter((x) => ANSWERS[x.id])) for (const w of [i.id, i.component]) assert.ok(!data.toLowerCase().includes(w.toLowerCase()), w);
});
test('the suggested marks accept the real names and common local words', () => {
  const right = (id, t) => new RegExp(ANSWERS[id][0], 'u').test(t);
  for (const id of Object.keys(ANSWERS)) assert.ok(right(id, id === 'fund-statement' ? 'fund statement' : id.replaceAll('-', ' ')), id);
  for (const [id, t] of [['ablution', 'wudu'], ['ablution', 'wuzu'], ['ablution', 'vazoo'], ['prayer-mat', 'janamaz'], ['prayer-mat', 'jaa-namaz'], ['prayer-beads', 'tasbeeh'], ['auto-rickshaw', 'auto'], ['auto-rickshaw', 'riksha'], ['qibla-compass', 'kaaba'], ['tiffin-carrier', 'dabba'], ['zakat', 'zakaat'], ['iftar', 'iftaar']]) assert.ok(right(id, t), t);
  for (const [id, t] of [['auto-rickshaw', 'car'], ['auto-rickshaw', 'automatic'], ['prayer-beads', 'necklace'], ['qr-payment', 'qr code'], ['identity-verification', 'video']]) assert.ok(!right(id, t), t);
});
