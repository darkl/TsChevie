import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import { multiply } from '../src/algebra/Matrix.js';
import * as kernel from '../src/unipotent/green/GreenKernel.js';
import * as factors from '../src/rootdata/DirectFactors.js';
import { readFixture } from './fixtures/FixtureIO.ts';
import {
  verifyTwistedD2LeviCase,
  verifyTwistedD2LeviInventory,
  verifyTwistedD2LeviRejection,
} from './fixtures/verify-twisted-d-two-levi.ts';

const fixture = readFixture(
  'twisted-d-two-levi.json',
  new URL('./fixtures/oracles/twisted-d-two-levi.json', import.meta.url),
);

it('pins the complete native twisted-D2 rational Levi and isogeny inventory', () => {
  verifyTwistedD2LeviInventory(fixture);
});

for (const c of fixture.cases) {
  it(`${c.family} ${c.variant} ${c.kind} I=${c.leviSimpleRoots} w=${c.twistWord}: exact map, adjoint and lattice`, () => {
    verifyTwistedD2LeviCase(api, c);
  });
}

for (const c of fixture.rejections) {
  it(`${c.family} ${c.variant} ${c.kind} I=${c.leviSimpleRoots} w=${c.twistWord}: native nonnormalizing boundary`, () => {
    verifyTwistedD2LeviRejection(api, c);
  });
}

it('checks orbit-A1 torus signs and exact recomposition with ordinary Green rows', () => {
  for (const family of ['so-', 'pso-', 'spin-'] as const) {
    const input = api.rootdatum(family, 4);
    const induction = api.harishChandraInduction(input);
    expect(induction.scalar).toEqual([[1n, 1n]]);
    expect(induction.parabolicIndex.equals(api.q.pow(2).add(1))).toBe(true);
    expect(api.harishChandraInduction(input, [0, 1]).scalar).toEqual([
      [1n, 0n],
      [0n, 1n],
    ]);
    const uc = api.unipotentClasses(input, 3);
    const green = api.greenTable(uc);
    const values = api.unipotentValues(uc);

    for (const word of [[], [0], [1], [0, 1]]) {
      const table = api.lusztigInduction(input, [], word);
      const row = word.length % 2;
      let sign = 1n;

      if (row !== 0) {
        sign = -1n;
      }

      expect(table.scalar).toEqual([[sign, 1n]]);
      const recomposed = values.columnNames.map((_, j) =>
        values.scalar.reduce(
          (sum, r, i) => sum.add(api.CyclotomicHalfPolynomial.of(r[j]).scale(table.scalar[0][i])),
          api.CyclotomicHalfPolynomial.of(new api.LaurentPolynomial([])),
        ),
      );
      expect(recomposed.map((p) => p.toCanonical(1))).toEqual(
        green.scalar[row].map((p) => api.CyclotomicHalfPolynomial.of(p).toCanonical(1)),
      );
    }
  }
});

it('retains an order-four rational torus on the original coupled lattice', () => {
  const input = api.rootdatum('so-', 4);
  const table = api.lusztigInduction(input, [], [0]);
  expect(input.order).toBe(2);
  expect(table.group).toBe(input.W);
  expect(table.coset).toBe(input);
  expect(table.levi.rank).toBe(input.W.rank);
  expect(table.leviCoset.F).toEqual([
    [0, -1],
    [1, 0],
  ]);
  expect(table.leviCoset.order).toBe(4);
  expect(table.leviCoset.W).toBe(table.levi);
  expect(multiply(table.leviCoset.F, table.leviCoset.F)).toEqual([
    [-1, 0],
    [0, -1],
  ]);
});

it('keeps the full root cycle and central Frobenius distinct without Green or product decomposition', () => {
  const solve = vi.spyOn(kernel, 'greenFactorization').mockImplementation(() => {
    throw new Error('Green blocked');
  });
  const split = vi.spyOn(factors, 'directFactors').mockImplementation(() => {
    throw new Error('Integral factors blocked');
  });

  try {
    const input = api.rootdatum('spin-', 4);
    expect(api.harishChandraInduction(input).scalar).toEqual([[1n, 1n]]);
    expect(api.lusztigInduction(input, [], [0]).scalar).toEqual([[-1n, 1n]]);
    expect(solve).not.toHaveBeenCalled();
    expect(split).not.toHaveBeenCalled();
  } finally {
    vi.restoreAllMocks();
  }
});

it('selects split and interchanging providers independently for the same paired datum', () => {
  const input = api.rootdatum('so-', 4);
  const split = api.harishChandraInduction(input.W);
  const twisted = api.harishChandraInduction(input);
  expect(split.targetCharacters.length).toBe(4);
  expect(twisted.targetCharacters.length).toBe(2);
  expect(api.harishChandraInduction(input.W)).toBe(split);
  expect(api.harishChandraInduction(input)).toBe(twisted);
});
