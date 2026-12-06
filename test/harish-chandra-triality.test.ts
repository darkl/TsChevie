import { readFixture } from './fixtures/FixtureIO.ts';
import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import { blockDiagonal } from '../src/algebra/Matrix.js';
import * as green from '../src/unipotent/green/GreenKernel.js';
import * as icc from '../src/unipotent/green/ICCTable.js';
import * as api from '../src/index.js';
import {
  verifyTrialityHCCase,
  verifyTrialityHCInventory,
} from './fixtures/verify-harish-chandra-triality.ts';

const fixture = readFixture('harish-chandra-triality.json', new URL('./fixtures/oracles/harish-chandra-triality.json', import.meta.url));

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

    if (orientation === 1) {
      F = F.map((row) => F.map((_, j) => row.reduce((s, x, i) => s + x * F[i][j], 0)));
    }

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

it('retains central Frobenius, actual Spin lattices and cache identities without value tables', () => {
  const solve = vi.spyOn(green, 'greenFactorization').mockImplementation(() => {
    throw new Error('Green blocked');
  });
  const factor = vi.spyOn(icc, 'exactICCSeriesData').mockImplementation(() => {
    throw new Error('ICC blocked');
  });

  try {
    const base = api.rootdatum('3D4sc');
    const group = base.W.product(api.torus(2));
    const F = blockDiagonal(base.F, [
      [0, -1],
      [1, 0],
    ]);
    const input = new api.RootDatumCoset(group, F);
    const roots = group.components[0].indices;

    for (const I of [[], [roots[2]], [roots[0], roots[1], roots[3]], [...roots]] as const) {
      const table = api.harishChandraInduction(input, I);
      expect(table.group).toBe(group);
      expect(table.coset).toBe(input);
      expect(table.levi.rank).toBe(6);
      expect(table.leviCoset!.F).toEqual(F);
      expect(table.leviCoset!.order).toBe(12);
      expect(table.scalar).toEqual(api.harishChandraInduction(base, I).scalar);
      expect(api.harishChandraInduction(input, [...I].reverse())).toBe(table);
      expect(table.blockRoots.every(Object.isFrozen)).toBe(true);
      expect(Object.isFrozen(table.blockRoots)).toBe(true);
      expect(Object.isFrozen(table.blockSizes)).toBe(true);
      expect(api.harishChandraRestriction(input, I).scalar).toEqual(
        table.scalar[0].map((_, j) => table.scalar.map((r) => r[j])),
      );
    }

    const borel = api.harishChandraInduction(input);
    const expected = api.q
      .add(1)
      .mul(api.q.pow(3).add(1))
      .mul(api.q.pow(8).add(api.q.pow(4)).add(1));
    expect(borel.parabolicIndex.equals(expected)).toBe(true);

    for (const I of [[roots[2]], [roots[0], roots[1], roots[3]]] as const) {
      const table = api.harishChandraInduction(input, I);
      expect(table.parabolicIndex.mul(api.q.pow(I.length).add(1)).equals(expected)).toBe(true);
    }

    expect(solve).not.toHaveBeenCalled();
    expect(factor).not.toHaveBeenCalled();
  } finally {
    vi.restoreAllMocks();
  }
});

it('requires complete Frobenius orbits for a standard triality Levi', () => {
  const input = api.rootdatum('3D4');
  const roots = input.W.components[0].indices;

  for (const I of [[roots[0]], [roots[0], roots[1]], [roots[0], roots[2]]] as const) {
    expect(() => api.harishChandraInduction(input, I)).toThrow(/Frobenius-stable/);
  }

  expect(api.harishChandraInduction(api.rootdatum('2D', 4)).targetCharacters).toHaveLength(10);
});
