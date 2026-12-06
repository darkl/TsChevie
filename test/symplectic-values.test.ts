import { readFixture } from './fixtures/FixtureIO.ts';
// Exact MIT Chevie.jl oracles; generation is an explicit step outside the test suite.
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import * as api from '../src/index.js';
import {
  canonicalHalfPolynomial,
  verifySymplecticCase,
  verifySymplecticInventory,
} from './fixtures/verify-symplectic-values.ts';

const fixture = readFixture('classical-sp.json', new URL('./fixtures/oracles/classical-sp.json', import.meta.url));

it('records the pinned complete symplectic oracle matrix', () => {
  verifySymplecticInventory(fixture);
});

for (const entry of fixture.cases) {
  for (const kind of ['green', 'unipotent'] as const) {
    it(`${entry.family}${entry.dimension} p=${entry.characteristic} ${kind}: exact full tables and labels`, () => {
      verifySymplecticCase(api, entry, kind);
    }, 60000);
  }
}

it('retains Sp4 half-powers in Green rows and removes hc=0 before the unipotent Fourier transform', () => {
  const sp = fixture.cases[0];
  const oddTerms = (rows: [number, string, string][][][]) =>
    rows.flat(2).filter(([exponent]) => exponent % 2 !== 0);
  expect(sp.springerSeries.map(({ relativeRank, hc }) => [relativeRank, hc])).toEqual([
    [2, 1],
    [1, 0],
  ]);
  expect(sp.sourceUnipotentNames).toEqual(['11.', '1.1', '.11', '2.', '.2', 'B2']);
  expect(sp.green).toHaveLength(7);
  expect(sp.unipotent).toHaveLength(6);
  for (const [green, unipotent] of [
    [sp.green, sp.unipotent],
    [sp.localGreen, sp.localUnipotent],
  ] as const) {
    expect(oddTerms(green.slice(0, 5))).toEqual([]);
    expect(oddTerms(green.slice(5)).length).toBeGreaterThan(0);
    expect(oddTerms(unipotent)).toEqual([]);
  }
  expect(sp.columnNames).toEqual(['22(11)', '22(2)', '1111', '211(11)', '211(2)', '4(11)', '4(2)']);
  expect(sp.localSystemNames).toEqual([
    '22^(11)',
    '22^(2)',
    '1111^(Id)',
    '211^(11)',
    '211^(2)',
    '4^(11)',
    '4^(2)',
  ]);
});

it('checks Sp4 to CSp4 rational-class fusion, retaining both (2,2) classes', () => {
  const sp = fixture.cases[0];
  const csp = fixture.cases[2];
  expect(csp.columnNames).toEqual(['22(11)', '22(2)', '1111', '211', '4']);
  const image = [0, 1, 2, 3, 3, 4, 4];
  for (let i = 0; i < 6; i++) {
    expect(sp.unipotent[i]).toEqual(image.map((j) => csp.unipotent[i][j]));
  }
  for (let j = 0; j < 5; j++) {
    const sum = image.flatMap((target, k) => {
      if (target === j) {
        return sp.classSizes[k];
      }
      return [];
    });
    expect(canonicalHalfPolynomial(sum)).toEqual(csp.classSizes[j]);
  }
});

it('canonicalizes equivalent half-power and rational Laurent representations', () => {
  expect(
    canonicalHalfPolynomial([
      [3, '-2/-4', '0'],
      [-1, '1', '0'],
      [3, '1/2', '0'],
      [9, '0', '0'],
    ]),
  ).toEqual(
    canonicalHalfPolynomial({
      valuation: -1,
      exponentDenominator: 2,
      coefficients: ['1', '0', '0', '0', '1'],
    }),
  );
  expect(
    canonicalHalfPolynomial(
      new api.RationalLaurentPolynomial(new api.LaurentPolynomial([1, 2], -1), 2),
    ),
  ).toEqual([
    [-2, '1/2', '0'],
    [0, '1', '0'],
  ]);
});

it('keeps the radical option compatible with rational families and validates fields', () => {
  const sp = api.rootdatum('sp', 4);
  expect(api.greenTable(sp, 3, { squareRoots: true }).scalar).toEqual(
    api.greentable(sp, { squareRoots: true }).specialize(3).scalar,
  );
  expect(api.greenTable(sp.product(api.torus(1)), 3, { squareRoots: true }).scalar).toEqual(
    api.greenTable(sp, 3, { squareRoots: true }).scalar,
  );
  expect(api.greenTable(sp, 4, { squareRoots: true }).columnNames).toHaveLength(6);
  expect(() => api.greenTable(sp, { squareRoots: true }).specialize(4)).toThrow(
    /characteristic-two class data/,
  );
  expect(() => api.greenTable(api.unipotentClasses(sp, 3), 5, { squareRoots: true })).toThrow(
    /characteristic/,
  );
  expect(api.greenTable(api.rootdatum('sp', 2), { squareRoots: true }).columnNames).toHaveLength(3);
  for (const group of [api.rootdatum('gl', 3), api.rootdatum('pso', 8), api.rootdatum('G2')]) {
    expect(
      api
        .greenTable(group, 7, { squareRoots: true })
        .scalar.map((row) => row.map((x) => x.toBigInt())),
    ).toEqual(api.greenTable(group, 7).scalar);
  }
  expect(
    api
      .greenTable(api.rootdatum('G2'), 2, { squareRoots: true })
      .scalar.map((row) => row.map((x) => x.toBigInt())),
  ).toEqual(api.greenTable(api.rootdatum('G2'), 2).scalar);
  expect(() => api.greenTable(api.rootdatum('G2'), 3, { squareRoots: true })).toThrow(/cyclotomic/);
  expect(() =>
    api.greenTable(api.rootdatum('G2'), { squareRoots: true, qMod3: 2 }).specialize(7),
  ).toThrow(/residue branch/);
});

it.each([4, 6, 8, 12])(
  'checks independent Sp%s degree, class-size and character invariants',
  (n) => {
    const rank = n / 2;
    const table = api.unipotentValues(api.rootdatum('sp', n), 3);
    const identity = table.columnPartitions.findIndex((p) => p.every((part) => part === 1));
    expect(table.cardClass[identity]).toBe(1n);
    expect(table.cardClass.every((size) => size > 0n)).toBe(true);
    expect(table.cardClass.reduce((sum, size) => sum + size, 0n)).toBe(
      3n ** BigInt(2 * rank * rank),
    );
    expect(table.scalar.some((row) => row.every((value) => value === 1n))).toBe(true);
    expect(
      table.scalar.some((row) =>
        row.every((value, j) => value === (j === identity ? 3n ** BigInt(rank * rank) : 0n)),
      ),
    ).toBe(true);
  },
  60000,
);
