import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import * as api from '../src/index.js';
import {
  verifyTrialityHCCase,
  verifyTrialityHCInventory,
} from './fixtures/verify-harish-chandra-triality.mjs';
const fixture = JSON.parse(
  readFileSync(new URL('./fixtures/oracles/harish-chandra-triality.json', import.meta.url), 'utf8'),
);
it('pins exact triality HC coefficients and actual series labels', () =>
  verifyTrialityHCInventory(fixture));
for (const c of fixture.cases) {
  it(`${c.family} orientation=${c.orientation} ${c.kind} frame=${c.permutation ?? 'standard'}`, () =>
    verifyTrialityHCCase(api, c));
}
it('distinguishes the two relative reflections and excludes both cuspidals', () => {
  for (const orientation of [0, 1]) {
    const input = api.rootdatum('3D4');
    let F = input.F;
    if (orientation === 1)
      F = F.map((row) => F.map((_, j) => row.reduce((s, x, i) => s + x * F[i][j], 0)));
    const group = api.spets(input.W, F);
    const roots = group.W.components[0].indices;
    const central = [roots[2]];
    const arms = [roots[0], roots[1], roots[3]];
    for (const [I, trivial, steinberg] of [
      [central, [0, 2, 5, 6], [1, 2, 4, 6]],
      [arms, [0, 2, 4, 6], [1, 2, 5, 6]],
    ] as const) {
      const table = api.harishChandraInduction(group, I);
      const nonzero = (row: readonly bigint[]): number[] =>
        row.flatMap((x, i) => (x === 0n ? [] : [i]));
      expect(nonzero(table.scalar[0])).toEqual(steinberg);
      expect(nonzero(table.scalar[1])).toEqual(trivial);
      expect(table.scalar.flat().every((x) => x === 0n || x === 1n)).toBe(true);
      expect(table.targetCharacters[3].parameter.kind).toBe('harishChandra');
      const borel = api.harishChandraInduction(group);
      expect(table.scalar[0].map((x, i) => x + table.scalar[1][i])).toEqual(borel.scalar[0]);
      expect(borel.scalar[0]).toEqual([1n, 1n, 2n, 0n, 1n, 1n, 2n, 0n]);
    }
  }
});
