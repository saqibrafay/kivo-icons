import test from 'node:test';
import assert from 'node:assert/strict';
import { compare, load } from './lib/compare.mjs';

test('React draws every solid and duotone icon exactly like the source files', async () => assert.deepEqual(await compare(await load('packages/react/src/index.ts'), ['solid', 'duotone']), []));
