import { readFixture } from './fixtures/FixtureIO.ts';
import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import * as kernel from '../src/unipotent/green/GreenKernel.js';
import { F4UnipotentFamily } from '../src/unipotent/exceptional/F4Provider.js';
import {
  canonicalF4Exact,
  verifyF4BadGreenInventory,
  verifyF4BadGreenCase,
} from './fixtures/verify-f4-bad-green-icc.ts';
import { verifyF4ICCSeries } from './fixtures/verify-f4-green-icc.ts';
const fixture = readFixture('f4-bad-green-icc.json', new URL('./fixtures/oracles/f4-bad-green-icc.json', import.meta.url));

it('pins every bad-characteristic F4 Green column and Springer ICC block exactly', () =>
  verifyF4BadGreenInventory(fixture));

it('canonicalizes equivalent cyclotomic Laurent expressions across term and cyclotomic presentations', () => {
  const i = api.CyclotomicNumber.rootOfUnity(4);
  const sameI = new api.CyclotomicNumber(4, [1, 1, 1]);
  const a = new api.CyclotomicHalfPolynomial([i.add(1), 0, i.neg()], -1);
  const b = new api.CyclotomicHalfPolynomial([sameI.neg()]).add(
    new api.CyclotomicHalfPolynomial([sameI.add(1)], -1),
  );
  expect(canonicalF4Exact(a, 4)).toEqual([
    [-1, '1', '1'],
    [0, '0', '-1'],
  ]);
  expect(canonicalF4Exact(b, 4)).toEqual(canonicalF4Exact(a, 4));
});

it('keeps every ICC block independent of value selection and Green row transforms', () => {
  const rows = vi.spyOn(kernel, 'transformGreenRows').mockImplementation(() => {
    throw new Error('Green rows blocked');
  });
  const values = vi.spyOn(F4UnipotentFamily.prototype, 'valueProvider').mockImplementation(() => {
    throw new Error('Value selection blocked');
  });
  try {
    for (const p of [3, 2]) {
      const uc = api.unipotentClasses(api.rootdatum('F4'), p);
      for (const [index, s] of uc.springerSeries.entries()) {
        expect(api.iccTable(uc, index).scalar).toHaveLength(s.localSystems.length);
      }
    }
    expect(rows).not.toHaveBeenCalled();
    expect(values).not.toHaveBeenCalled();
  } finally {
    vi.restoreAllMocks();
  }
});

for (const entry of fixture.cases) {
  const label = `${entry.frame} roots=${entry.permutation} p=${entry.characteristic}`;
  it(`F4 exact Green ${label}: full rational and local-system coefficient parity`, () =>
    verifyF4BadGreenCase(api, entry));
  for (const series of entry.icc) {
    it(`F4 ICC ${label} series=${series.series}: all transition and pairing coefficients`, () =>
      verifyF4ICCSeries(api, entry, series));
  }
}

it('retains the characteristic-two S3 sign singleton and exact primitive cyclic phases', () => {
  for (const [p, N, rows] of [
    [3, 3, [26, 27]],
    [2, 4, [31, 32]],
  ] as const) {
    const uc = api.unipotentClasses(api.rootdatum('F4'), p);
    const t = api.greenTable(uc, { exact: true });
    const column = t.classes.findIndex(([c, a]) => c === 15 && a === 1);
    const z = api.CyclotomicNumber.rootOfUnity(N);
    expect(t.scalar[rows[0]][column].coefficient(2).equals(z)).toBe(true);
    expect(t.scalar[rows[1]][column].coefficient(2).equals(z.conjugate())).toBe(true);
    expect(() => api.greenTable(uc)).toThrow(/exact/);
  }
  const t = api.greenTable(api.unipotentClasses(api.rootdatum('F4'), 2), { exact: true });
  for (const [j, [c, a]] of t.classes.entries()) {
    let expected = api.CyclotomicHalfPolynomial.of(new api.LaurentPolynomial([]));
    if (c === 10) {
      expected = api.CyclotomicHalfPolynomial.of(api.q.pow(6).mul([1, -1, 1][a]));
    }
    expect(canonicalF4Exact(t.scalar[25][j], 4)).toEqual(canonicalF4Exact(expected, 4));
  }
});
