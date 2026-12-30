import test from 'node:test';
import assert from 'node:assert/strict';
import { compare, load } from './lib/compare.mjs';

test('React Native draws every rounded and sharp icon exactly like the source files', async () => assert.deepEqual(await compare(await load('packages/react-native/src/index.ts'), ['rounded', 'sharp']), []));
