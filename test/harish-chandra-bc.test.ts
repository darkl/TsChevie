import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import * as api from '../src/index.js';
import {
  verifyBCHarishChandraCase,
  verifyBCHarishChandraInventory,
} from './fixtures/verify-harish-chandra-bc.mjs';

const fixture = JSON.parse(
  readFileSync(new URL('./fixtures/oracles/harish-chandra-bc.json', import.meta.url), 'utf8'),
);
it('pins exact B/C Harish-Chandra matrices, symbols and actual Levi lattices', () =>
  verifyBCHarishChandraInventory(fixture));
for (const c of fixture.cases) {
  it(`${c.family}${c.parameters} roots=${c.leviSimpleRoots} frame=${c.permutation ?? 'standard'}`, () =>
    verifyBCHarishChandraCase(api, c));
}

it('keeps the cuspidal B2 source in its nonprincipal B3 series', () => {
  const t = api.harishChandraInduction(api.rootdatum('so', 7), [0, 1]);
  const row = t.rowNames.indexOf('B2\\otimes Id');
  expect(row).toBeGreaterThanOrEqual(0);
  expect(t.columnNames.filter((_, j) => t.scalar[row][j] !== 0n)).toEqual(['B2:2', 'B2:11']);
  expect(t.scalar[row].filter((x) => x !== 0n)).toEqual([1n, 1n]);
});
