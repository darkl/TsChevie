import { readFixture } from './fixtures/FixtureIO.ts';
import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import * as kernel from '../src/unipotent/green/GreenKernel.js';
import { F4UnipotentFamily } from '../src/unipotent/exceptional/F4Provider.js';
import { canonicalPolynomial } from './fixtures/canonical.ts';
import {
  verifyF4GreenInventory,
  verifyF4GreenCase,
  verifyF4ICCSeries,
} from './fixtures/verify-f4-green-icc.ts';

const fixture = readFixture('f4-green-icc.json', new URL('./fixtures/oracles/f4-green-icc.json', import.meta.url));

it('pins complete exact F4 Green columns, Weyl data and both ICC series', () =>
  verifyF4GreenInventory(fixture));

it('shares both ICC factorizations with Green while keeping ICC independent of row transforms', () => {
  const solve = vi.spyOn(kernel, 'greenFactorization');
  const rows = vi.spyOn(kernel, 'transformGreenRows').mockImplementation(() => {
    throw new Error('Green row transform blocked');
  });
  const values = vi.spyOn(F4UnipotentFamily.prototype, 'valueProvider').mockImplementation(() => {
    throw new Error('Value construction blocked');
  });
  try {
    const group = api.rootdatum('F4');
    const principal = api.iccTable(group);
    const cuspidal = api.iccTable(group, 1);
    expect(principal.scalar).toHaveLength(25);
    expect(cuspidal.L[0][0].equals(api.q.pow(12))).toBe(true);
    expect(solve).toHaveBeenCalledTimes(2);
    expect(rows).not.toHaveBeenCalled();
    expect(values).not.toHaveBeenCalled();
    rows.mockRestore();
    values.mockRestore();
    api.greenTable(group);
    expect(solve).toHaveBeenCalledTimes(2);
    expect(api.iccTable(api.rootdatum('F4')).scalar).toBe(principal.scalar);
  } finally {
    vi.restoreAllMocks();
  }
});

for (const entry of fixture.cases) {
  const label = `${entry.frame} roots=${entry.permutation} p=${entry.characteristic}`;
  it(`F4 Green ${label}: full rational and local-system coefficient parity`, () =>
    verifyF4GreenCase(api, entry));
  for (const series of entry.icc) {
    it(`F4 ICC ${label} series=${series.series}: full exact transitions and pairings`, () =>
      verifyF4ICCSeries(api, entry, series));
  }
}

it('retains the cuspidal S4 sign q^6 and independent identity flag polynomial', () => {
  const t = api.greenTable(api.rootdatum('F4'));
  const sign = [1, -1, 1, 1, -1];
  for (const [j, [c, a]] of t.classes.entries()) {
    let expected = api.q.mul(0);
    if (c === 10) {
      expected = api.q.pow(6).mul(sign[a]);
    }
    expect(canonicalPolynomial(t.scalar[25][j])).toEqual(canonicalPolynomial(expected));
  }
  const flag = [2, 6, 8, 12].reduce(
    (product, d) => product.mul(new api.LaurentPolynomial(Array<bigint>(d).fill(1n))),
    new api.LaurentPolynomial([1]),
  );
  expect(t.scalar[0][0].equals(flag)).toBe(true);
  expect(() => t.specialize(4)).toThrow(/good characteristic/);
  expect(() => t.specialize(9)).toThrow(/good characteristic/);
  expect(() => api.iccTable(api.rootdatum('F4'), 2)).toThrow(/series/i);
});
