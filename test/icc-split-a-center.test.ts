import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import * as kernel from '../src/unipotent/GreenKernel.js';
import * as values from '../src/unipotent/TypeAValues.js';
import { CyclicTypeAValues } from '../src/unipotent/CyclicTypeAValues.js';
import { canonicalPolynomial } from './fixtures/canonical.mjs';
import {
  verifyICCCenterInventory,
  verifyICCCenterSeries,
} from './fixtures/verify-icc-split-a-center.mjs';

const fixture = JSON.parse(
  readFileSync(new URL('./fixtures/oracles/icc-split-a-center.json', import.meta.url), 'utf8'),
);
it('pins complete exact split-A center ICC matrices and source series metadata', () =>
  verifyICCCenterInventory(fixture));

// Request the nonprincipal A1 block before either reduced degree has a cache.
it('shares the relative factorization with cyclic Green values in both request orders', () => {
  const solve = vi.spyOn(kernel, 'greenFactorization');
  const transform = vi.spyOn(kernel, 'transformGreenRows').mockImplementation(() => {
    throw new Error('Green row transform blocked');
  });
  const allValues = vi.spyOn(values, 'typeAValueData').mockImplementation(() => {
    throw new Error('Value construction blocked');
  });
  const cyclic = vi.spyOn(CyclicTypeAValues.prototype, 'exactTable').mockImplementation(() => {
    throw new Error('Cyclic value construction blocked');
  });
  try {
    const group = api.rootdatum('slmod', 4, 2);
    const t = api.iccTable(group, 1);
    expect(t.scalar[0][1].equals(api.q)).toBe(true);
    expect(solve).toHaveBeenCalledTimes(1);
    api.iccTable(api.rootdatum('sl', 4), 1);
    expect(solve).toHaveBeenCalledTimes(1);
    transform.mockRestore();
    allValues.mockRestore();
    cyclic.mockRestore();
    api.greenTable(group, { exact: true, fieldSize: 5 });
    expect(solve).toHaveBeenCalledTimes(2);
    const sl6 = api.rootdatum('sl', 6);
    api.greenTable(sl6, { exact: true, fieldSize: 7 });
    const count = solve.mock.calls.length;
    api.iccTable(sl6, 1);
    api.iccTable(sl6, 2);
    expect(solve).toHaveBeenCalledTimes(count);
  } finally {
    vi.restoreAllMocks();
  }
});

for (const entry of fixture.cases) {
  for (const series of entry.series) {
    it(
      `${entry.family}${entry.parameters} p=${entry.characteristic} series ${series.series}: full exact ICC matrices and labels`,
      () => verifyICCCenterSeries(api, entry, series),
      60000,
    );
  }
}

it('pins the SL4/mu2 A1 transition, stored pairing and actual support dimensions', () => {
  const t = api.iccTable(api.rootdatum('slmod', 4, 2), 1);
  expect(t.relativeRank).toBe(1);
  expect(t.levi).toEqual([0, 2]);
  expect(t.dimBu).toEqual([2, 0]);
  expect(t.localSystems).toEqual([
    [2, 0],
    [4, 0],
  ]);
  expect(t.rowNames).toEqual(['22^(11)', '4^(11)']);
  expect(t.columnNames).toEqual(['11', '2']);
  expect(t.scalar.map((r) => r.map(canonicalPolynomial))).toEqual(
    [
      [1, api.q],
      [0, 1],
    ].map((r) => r.map(canonicalPolynomial)),
  );
  expect(t.L[0][0].equals(api.q)).toBe(true);
  expect(t.L[1][1].equals(api.q.pow(3).mul(api.q.pow(2).sub(1)))).toBe(true);
  expect(t.omega.map((r) => r.map(canonicalPolynomial))).toEqual(
    [
      [api.q, api.q.pow(2)],
      [api.q.pow(2), api.q.pow(5)],
    ].map((r) => r.map(canonicalPolynomial)),
  );
});

it('retains both SL3 cuspidal characters and removes the defining-prime central part', () => {
  const G = api.rootdatum('sl', 3);
  expect(api.iccTable(G).seriesCount).toBe(3);
  for (const index of [1, 2]) {
    const t = api.iccTable(G, index);
    expect(t.centralCharacter).toEqual([{ order: 3, exponent: index }]);
    expect(t.localSystems).toEqual([[2, index]]);
    expect(t.scalar[0][0].equals(1)).toBe(true);
    expect(t.L[0][0].equals(api.q)).toBe(true);
  }
  expect(api.iccTable(api.unipotentClasses(G, 3)).seriesCount).toBe(1);
  expect(() => api.iccTable(api.unipotentClasses(G, 3), 1)).toThrow(/series/);
  const quotient = api.rootdatum('slmod', 4, 2);
  expect(api.iccTable(quotient).localSystems[2]).toEqual([2, 1]);
  expect(api.iccTable(api.unipotentClasses(quotient, 2)).localSystems[2]).toEqual([2, 0]);
  expect(() => api.iccTable(api.unipotentClasses(quotient, 2), 1)).toThrow(/series/);
});
