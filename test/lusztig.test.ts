import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import * as api from '../src/index.js';
import { verifyLusztigCase, verifyLusztigInventory } from './fixtures/verify-lusztig-a.mjs';

const fixture = JSON.parse(
  readFileSync(new URL('./fixtures/oracles/lusztig-a.json', import.meta.url), 'utf8'),
);
it('pins exact rational-Levi Lusztig induction and adjoint restriction', () =>
  verifyLusztigInventory(fixture));
for (const c of fixture.cases) {
  it(`exact Lusztig ${c.family}${c.parameters} Levi ${c.blockSizes} word=${c.twistWord}, frame=${c.permutation ?? 'standard'}`, () =>
    verifyLusztigCase(api, c));
}

it('induces the (2,1)-torus to the stated signed GL3 expansion', () => {
  const table = api.lusztigInduction(api.rootdatum('gl', 3), [], [0]);
  expect(table.columnNames).toEqual(['111', '21', '3']);
  expect(table.scalar).toEqual([[-1n, 0n, 1n]]);
  expect(table.apply([1])).toEqual([-1n, 0n, 1n]);
  expect(table.degreeIndex.toString()).toBe('-q^3 + 1');
});
