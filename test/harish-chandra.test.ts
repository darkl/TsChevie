import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import * as api from '../src/index.js';
import {
  verifyHarishChandraCase,
  verifyHarishChandraInventory,
} from './fixtures/verify-harish-chandra-a.mjs';

const fixture = JSON.parse(
  readFileSync(new URL('./fixtures/oracles/harish-chandra-a.json', import.meta.url), 'utf8'),
);
it('pins exact split-A induction, adjunction and the separate reference-helper discrepancies', () =>
  verifyHarishChandraInventory(fixture));
for (const c of fixture.cases) {
  it(`exact HC ${c.family}${c.parameters} Levi ${c.blockSizes}, frame=${c.permutation ?? 'standard'}`, () =>
    verifyHarishChandraCase(api, c));
}
it('induces the stated trivial and Steinberg GL2 rows to GL3', () => {
  const t = api.harishChandraInduction(api.rootdatum('gl', 3), [0]);
  expect(t.columnNames).toEqual(['111', '21', '3']);
  expect(t.rowNames).toEqual(['11\\otimes Id', '2\\otimes Id']);
  expect(t.scalar).toEqual([
    [1n, 1n, 0n],
    [0n, 1n, 1n],
  ]);
  expect(t.apply([0n, 1n])).toEqual([0n, 1n, 1n]);
  expect(t.apply([1n, 0n])).toEqual([1n, 1n, 0n]);
});
