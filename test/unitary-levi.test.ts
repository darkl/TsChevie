import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import * as api from '../src/index.js';
import {
  verifyUnitaryLeviCase,
  verifyUnitaryLeviInventory,
} from './fixtures/verify-unitary-levi.mjs';

const fixture = JSON.parse(
  readFileSync(new URL('./fixtures/oracles/unitary-levi.json', import.meta.url), 'utf8'),
);
it('pins full exact unitary HC and Lusztig coefficients and actual Frobenius data', () =>
  verifyUnitaryLeviInventory(fixture));

for (const c of fixture.cases) {
  it(`${c.kind} ${c.family}${c.parameters} blocks=${c.blockSizes} word=${c.twistWord} frame=${c.permutation ?? 'standard'}`, () =>
    verifyUnitaryLeviCase(api, c));
}

it('induces the rational-parabolic torus of U3 to the two principal characters', () => {
  const table = api.harishChandraInduction(api.rootdatum('u', 3));
  expect(table.columnNames).toEqual(['11', '^2A2', '2']);
  expect(table.scalar).toEqual([[1n, 0n, 1n]]);
  expect(table.parabolicIndex.toString()).toBe('q^3 + 1');
});

it('retains signed U3 nonsplit torus induction and its adjoint', () => {
  const group = api.rootdatum('u', 3);
  expect(api.lusztigInduction(group, [], [0]).scalar).toEqual([[-1n, -1n, 1n]]);
  expect(api.lusztigRestriction(group, [], [0]).apply([1, 0, 0])).toEqual([-1n]);
});
