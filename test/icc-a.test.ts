import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import * as kernel from '../src/unipotent/GreenKernel.js';
import * as values from '../src/unipotent/TypeAValues.js';
import { canonicalPolynomial } from './fixtures/canonical.mjs';
import { verifyICCAInventory, verifyICCACase } from './fixtures/verify-icc-a.mjs';

const fixture = JSON.parse(
  readFileSync(new URL('./fixtures/oracles/icc-a.json', import.meta.url), 'utf8'),
);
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
