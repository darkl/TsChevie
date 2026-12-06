import { readFixture } from './fixtures/FixtureIO.ts';
import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import * as kernel from '../src/unipotent/green/GreenKernel.js';
import * as values from '../src/unipotent/type-a/TypeAValues.js';
import { canonicalPolynomial } from './fixtures/canonical.ts';
import { verifyICCAInventory, verifyICCACase } from './fixtures/verify-icc-a.ts';

const fixture = readFixture('icc-a.json', new URL('./fixtures/oracles/icc-a.json', import.meta.url));
it('pins complete exact ICC transitions and both pairing matrices across split A forms', () =>
  verifyICCAInventory(fixture));

// This first request runs before the degree-four mathematical cache exists.
it('reuses one factorization for ICC first and later Green/value requests', () => {
  const solve = vi.spyOn(kernel, 'greenFactorization');
  const rowTransform = vi.spyOn(kernel, 'transformGreenRows').mockImplementation(() => {
    throw new Error('Green row construction blocked');
  });
  const allValues = vi.spyOn(values, 'typeAValueData').mockImplementation(() => {
    throw new Error('Value-table construction blocked');
  });
  try {
    const group = api.rootdatum('gl', 4);
    const t = api.iccTable(group);
    expect(t.scalar[0][1].equals(api.q.pow(2).add(api.q).add(1))).toBe(true);
    const other = api.iccTable(api.rootdatum('pgl', 4));
    expect(other.scalar).toBe(t.scalar);
    expect(other.L).toBe(t.L);
    expect(solve).toHaveBeenCalledTimes(1);
    t.specialize(2);
    expect(solve).toHaveBeenCalledTimes(1);
    rowTransform.mockRestore();
    allValues.mockRestore();
    api.greenTable(group);
    api.unipotentValues(group);
    expect(solve).toHaveBeenCalledTimes(1);
  } finally {
    vi.restoreAllMocks();
  }
});

it('reuses an earlier Green factorization for a later ICC request', () => {
  const solve = vi.spyOn(kernel, 'greenFactorization');
  try {
    const group = api.rootdatum('gl', 3);
    api.greenTable(group);
    const t = api.iccTable(group);
    expect(t.scalar).toHaveLength(3);
    expect(solve).toHaveBeenCalledTimes(1);
  } finally {
    vi.restoreAllMocks();
  }
});

for (const entry of fixture.cases) {
  it(
    `${entry.family}${entry.parameters} p=${entry.characteristic}: complete exact ICC P, L, omega and indexing`,
    () => verifyICCACase(api, entry),
    60000,
  );
}

it('pins GL4 stored orientation and unnormalized regular-class pairing independently', () => {
  const t = api.iccTable(api.rootdatum('gl', 4));
  const q = api.q;
  expect(t.rowNames).toEqual(['1111', '211', '22', '31', '4']);
  expect(t.columnNames).toEqual(t.rowNames);
  expect(t.dimBu).toEqual([6, 3, 2, 1, 0]);
  expect(t.scalar[0].map(canonicalPolynomial)).toEqual(
    [1, q.pow(2).add(q).add(1), q.pow(2).add(1), q.pow(2).add(q).add(1), 1].map(
      canonicalPolynomial,
    ),
  );
  expect(t.scalar[1][0].isZero).toBe(true);
  expect(t.L[0][0].equals(1)).toBe(true);
  expect(
    t.L[4][4].equals(q.pow(3).mul(q.pow(2).sub(1)).mul(q.pow(3).sub(1)).mul(q.pow(4).sub(1))),
  ).toBe(true);
});

it('recomposes the exact X-pairing and preserves equal-dimension blocks', () => {
  const t = api.iccTable(api.rootdatum('pgl', 6));
  expect(t.blocks.some((block) => block.length > 1)).toBe(true);
  const integral = (value: api.ValuePolynomial): api.LaurentPolynomial => {
    if (value instanceof api.RationalLaurentPolynomial) {
      expect(value.denominator).toBe(1n);
      return value.numerator;
    }
    return value;
  };
  const P = t.scalar.map((row) => row.map(integral));
  const L = t.L.map((row) => row.map(integral));
  const omega = P.map((_, i) =>
    P.map((_, j) => {
      let sum = api.LaurentPolynomial.of(0);
      for (let a = 0; a < P.length; a++) {
        for (let b = 0; b < P.length; b++) {
          sum = sum.add(P[a][i].mul(L[a][b]).mul(P[b][j]));
        }
      }
      return sum;
    }),
  );
  expect(omega.map((row) => row.map(canonicalPolynomial))).toEqual(
    t.omega.map((row) => row.map(canonicalPolynomial)),
  );
});

it('accepts Coxeter and explicit class records and validates ICC indices and fields', () => {
  const datum = new api.Coxeter('A', 2);
  const t = api.iccTable(datum);
  expect(t.group).toBe(datum.datum);
  expect(t).toBe(api.iccTable(datum.datum));
  expect(new api.ICCTable(datum).scalar).toBe(t.scalar);
  const uc = api.unipotentClasses(api.rootdatum('gl', 4), 3);
  const fixed = api.iccTable(uc);
  expect(fixed.uc).toBe(uc);
  expect(fixed.characteristic).toBe(3);
  const nine = fixed.specialize(9n);
  expect(nine.characteristic).toBe(3);
  expect(nine.frobeniusPower).toBe(2);
  expect(nine.localSystems).toBe(fixed.localSystems);
  expect(nine.blocks).toBe(fixed.blocks);
  expect(() => fixed.specialize(4)).toThrow(/characteristic/);
  for (const q of [0, 1, -3, 6, 12, 2.5, Number.MAX_SAFE_INTEGER + 1]) {
    expect(() => t.specialize(q)).toThrow(RangeError);
  }
  for (const series of [-1, 0.5, NaN, Infinity, Number.MAX_SAFE_INTEGER + 1]) {
    expect(() => api.iccTable(datum, series)).toThrow(/series index/);
  }
  expect(() => api.iccTable(datum, 1)).toThrow(/series 0/);
});

it('selects split-A central series and keeps unsupported families explicit', () => {
  for (const p of [0, 2, 3]) {
    const table = api.iccTable(api.unipotentClasses(api.rootdatum('sl', 4), p));
    if (p === 2) {
      expect(table.seriesCount).toBe(1);
    } else {
      expect(table.seriesCount).toBe(4);
    }
    expect(table.centralCharacter).toEqual([{ order: 1, exponent: 0 }]);
  }
  expect(api.iccTable(api.rootdatum('slmod', 4, 2)).seriesCount).toBe(2);
  expect(
    api.iccTable(api.rootdatum('u', 4)).scalar[0][1].equals(api.q.pow(2).sub(api.q).add(1)),
  ).toBe(true);
  expect(() => api.iccTable(api.rootdatum('G2'))).toThrow(/type A/);
  expect(api.iccTable(api.rootdatum('gl', 2).product(api.rootdatum('gl', 2))).scalar).toHaveLength(
    4,
  );
  expect(() => api.iccTable(api.rootdatum('so', 4))).toThrow(/integral lattice factors/);
  const torus = api.unipotentClasses(api.torus(2));
  expect(torus.classes).toEqual([
    { partition: [], name: '1', dimension: 0, dimBu: 0, componentGroupOrder: 1 },
  ]);
  expect(api.iccTable(torus).columnNames).toEqual(['Id']);
  expect(() => api.greenTable(torus)).toThrow(/pure torus/);
});
