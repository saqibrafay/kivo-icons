import test from 'node:test';
import assert from 'node:assert/strict';
import { compare, icons, load } from './lib/compare.mjs';

test('React draws every rounded and sharp icon exactly like the source files', async () => assert.deepEqual(await compare(await load('packages/react/src/index.ts'), ['rounded', 'sharp']), []));
test('animated React icons look like the static ones at rest', async () => {
  const moving = icons.filter((i) => i.motions.length);
  const lib = await load('packages/react/src/motion.ts');
  assert.equal(moving.length, Object.values(lib).filter((v) => typeof v === 'object').length);
  for (const i of moving) assert.deepEqual(await compare(lib, ['rounded'], [i], { animation: i.motions[0].id, trigger: 'manual' }), []);
});
