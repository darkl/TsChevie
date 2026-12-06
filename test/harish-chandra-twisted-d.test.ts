import { readFixture } from './fixtures/FixtureIO.ts';
import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import { blockDiagonal } from '../src/algebra/Matrix.js';
import { symbolBipartition } from '../src/unipotent/levi/shared/ClassicalLeviCharacters.js';
import { signedCharacter } from '../src/unipotent/classical/characters/SignedCharacters.js';
import * as green from '../src/unipotent/green/GreenKernel.js';
import * as icc from '../src/unipotent/green/ICCTable.js';
import {
  verifyTwistedDHCCase,
  verifyTwistedDHCInventory,
} from './fixtures/verify-harish-chandra-twisted-d.ts';

const fixture = readFixture('harish-chandra-twisted-d.json', new URL('./fixtures/oracles/harish-chandra-twisted-d.json', import.meta.url));

it('pins swapped ends, fixed and mixed rational Levis through the first cuspidal series', () => {
  verifyTwistedDHCInventory(fixture);
});

for (const c of fixture.cases) {
  let timeout = 5_000;

  if (c.parameters[0] >= 18) {
    // Complete high-rank matrices also run with coverage instrumentation.
    timeout = 20_000;
  }

  it(
    `${c.family}${c.parameters[0]} roots=${c.leviSimpleRoots} variant=${c.variant} orientation=${c.orientation} frame=${c.permutation ?? 'standard'}`,
    () => {
      verifyTwistedDHCCase(api, c);
    },
    timeout,
  );
}

it('checks the weighted B3 flag index and Borel compatibility of the two root orbits', () => {
  const input = api.rootdatum('spin-', 8);
  const roots = input.W.components[0].indices;
  const borel = api.harishChandraInduction(input);
  const weights = api.unipotentCharacters(input).harishChandraSeries[0].parameterExponents;
  const expected = api
    .allwords(new api.Coxeter('B', 3))
    .reduce(
      (sum, word) => sum.add(api.q.pow(word.reduce((length, root) => length + weights[root], 0))),
      new api.LaurentPolynomial([]),
    );
  expect(borel.parabolicIndex.equals(expected)).toBe(true);

  for (const [selected, factor] of [
    [[roots[0], roots[1]], api.q.pow(2).add(1)],
    [[roots[2]], api.q.add(1)],
    [[roots[0], roots[1], roots[3]], api.q.pow(2).add(1).mul(api.q.add(1))],
  ] as const) {
    const table = api.harishChandraInduction(input, selected);
    expect(table.parabolicIndex.mul(factor).equals(expected)).toBe(true);
    expect(
      table.scalar.reduce(
        (sum, row) => sum.map((value, i) => value + row[i]),
        table.columnNames.map(() => 0n),
      ),
    ).toEqual(borel.scalar[0]);
  }
});

it('checks a held-out rank-seven Borel by independent signed character dimensions', () => {
  const table = api.harishChandraInduction(api.rootdatum('spin-', 14));
  const identity = [Array<number>(6).fill(1), []] as const;
  const dimensions = table.targetCharacters.map((character) => {
    if (character.parameter.kind !== 'symbol') {
      throw new Error('Expected actual twisted-D symbols');
    }

    return signedCharacter(symbolBipartition(character.parameter.symbol), identity);
  });
  expect(table.scalar).toEqual([dimensions]);
});

it('retains the first nonprincipal actual series and its two rank-one targets', () => {
  const input = api.rootdatum('spin-', 20);
  const table = api.harishChandraInduction(
    input,
    Array.from({ length: 9 }, (_, i) => i),
  );
  const source = table.sourceCharacters.findIndex((character) => {
    const first = character.parameter.kind === 'product' && character.parameter.factors[0];
    return first !== false && first.kind === 'symbol' && first.symbol.defect === 6;
  });
  expect(source).toBeGreaterThanOrEqual(0);
  const indices = table.scalar[source].flatMap((value, i) => {
    if (value === 0n) {
      return [];
    }

    expect(value).toBe(1n);
    return [i];
  });
  const actual = api
    .unipotentCharacters(input)
    .harishChandraSeries.find((series) => series.cuspidalName === '{}^2D_9')!;
  expect([...indices].sort((a, b) => a - b)).toEqual(
    [...actual.characterIndices].sort((a, b) => a - b),
  );
  expect(actual.parameterExponents).toEqual([6]);
});

it('keeps full central Frobenius, integral forms and frozen frames without value tables', () => {
  const solve = vi.spyOn(green, 'greenFactorization').mockImplementation(() => {
    throw new Error('Green blocked');
  });
  const factor = vi.spyOn(icc, 'exactICCSeriesData').mockImplementation(() => {
    throw new Error('ICC blocked');
  });

  try {
    for (const c of fixture.cases.filter(
      (c) => c.parameters[0] === 8 && ['so-', 'spin-', 'gspin-', 'halfspin-'].includes(c.family),
    )) {
      const base = new api.RootDatum(c.simpleRoots, c.simpleCoroots, { rank: c.rank });
      const group = base.product(api.torus(2));
      const central = [
        [0, -1],
        [1, 0],
      ] as const;
      const input = new api.RootDatumCoset(group, blockDiagonal(c.F, central));
      const table = api.harishChandraInduction(input, c.leviSimpleRoots);
      const plain = api.harishChandraInduction(
        new api.RootDatumCoset(base, c.F),
        c.leviSimpleRoots,
      );
      expect(input.order).toBe(4);
      expect(table.group).toBe(group);
      expect(table.coset).toBe(input);
      expect(table.levi.rank).toBe(c.rank + 2);
      expect(table.leviCoset!.F).toEqual(blockDiagonal(c.leviFrobenius, central));
      expect(table.scalar).toEqual(plain.scalar);
      expect(table.parabolicIndex.equals(plain.parabolicIndex)).toBe(true);
      expect(Object.isFrozen(table.chain)).toBe(true);
      expect(Object.isFrozen(table.blockRoots) && table.blockRoots.every(Object.isFrozen)).toBe(
        true,
      );
      expect(api.harishChandraInduction(input, [...c.leviSimpleRoots].reverse())).toBe(table);
    }

    expect(solve).not.toHaveBeenCalled();
    expect(factor).not.toHaveBeenCalled();
  } finally {
    vi.restoreAllMocks();
  }
});

it('requires the complete swapped end-node orbit', () => {
  const input = api.rootdatum('spin-', 8);
  const roots = input.W.components[0].indices;
  expect(() => api.harishChandraInduction(input, [roots[0]])).toThrow(/Frobenius-stable/);
  expect(() => api.harishChandraInduction(input, [roots[1], roots[2]])).toThrow(/Frobenius-stable/);
});
