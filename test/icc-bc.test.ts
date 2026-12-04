import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import * as kernel from '../src/unipotent/GreenKernel.js';
import * as classical from '../src/unipotent/ClassicalFamily.js';
import { SpinValues } from '../src/unipotent/SpinValues.js';
import { canonicalPolynomial } from './fixtures/canonical.mjs';
import { verifyICCBCInventory, verifyICCBCSeries } from './fixtures/verify-icc-bc.mjs';

const fixture = JSON.parse(
  readFileSync(new URL('./fixtures/oracles/icc-bc.json', import.meta.url), 'utf8'),
);
const canonicalMatrix = (matrix: readonly (readonly api.ValuePolynomial[])[]) =>
  matrix.map((row) => row.map(canonicalPolynomial));
it('pins complete B/C ICC coefficients and independently pulled-back Spin indices', () =>
  verifyICCBCInventory(fixture));

// Run before this file populates the factor caches: ICC needs the shared
// factorization, but neither the Green row transform nor unipotent Fourier rows.
it('reuses B/C and faithful Spin Green factors while keeping row transforms lazy', () => {
  const solve = vi.spyOn(kernel, 'greenFactorization');
  const transform = vi.spyOn(kernel, 'transformGreenRows').mockImplementation(() => {
    throw new Error('Green row transform blocked');
  });
  const values = vi.spyOn(classical, 'classicalValueData').mockImplementation(() => {
    throw new Error('Classical values blocked');
  });
  const spin = vi.spyOn(SpinValues.prototype, 'exactTable').mockImplementation(() => {
    throw new Error('Spin values blocked');
  });
  try {
    const sp = api.rootdatum('sp', 4);
    const t = api.iccTable(sp, 1);
    expect(t.scalar[0][1].equals(api.q)).toBe(true);
    expect(solve).toHaveBeenCalledTimes(1);
    api.iccTable(sp, 0);
    expect(solve).toHaveBeenCalledTimes(2);
    transform.mockRestore();
    values.mockRestore();
    spin.mockRestore();
    api.greenTable(sp, { squareRoots: true });
    api.unipotentValues(sp);
    expect(solve).toHaveBeenCalledTimes(2);
    const greenFirst = api.rootdatum('sp', 6);
    api.greenTable(greenFirst, { squareRoots: true });
    const count = solve.mock.calls.length;
    for (let i = 0; i < 3; i++) {
      api.iccTable(greenFirst, i);
    }
    expect(solve).toHaveBeenCalledTimes(count);
    const spinGroup = api.rootdatum('spin', 7);
    transform.mockImplementation(() => {
      throw new Error('Green row transform blocked');
    });
    api.iccTable(spinGroup, 1);
    const spinCount = solve.mock.calls.length;
    transform.mockRestore();
    api.greenTable(spinGroup, { exact: true });
    const withPrincipal = solve.mock.calls.length;
    expect(withPrincipal).toBe(spinCount + 1);
    api.iccTable(spinGroup, 0);
    expect(solve).toHaveBeenCalledTimes(withPrincipal);
  } finally {
    vi.restoreAllMocks();
  }
});

for (const entry of fixture.cases) {
  for (const s of entry.series) {
    it(
      `${entry.family}${entry.dimension} p=${entry.characteristic} series ${s.series}: complete ICC matrices, blocks and local systems`,
      () => verifyICCBCSeries(api, entry, s),
      60000,
    );
  }
}

it('pins the nonprincipal Sp4 normalization separately from its Green square-root shift', () => {
  const t = api.iccTable(api.rootdatum('sp', 4), 1);
  expect(t.dimBu).toEqual([2, 0]);
  expect(t.localSystems).toEqual([
    [2, 0],
    [3, 0],
  ]);
  expect(t.columnNames).toEqual(['11', '2']);
  expect(t.rowNames).toEqual(['211^(11)', '4^(11)']);
  const zero = api.LaurentPolynomial.of(0),
    one = api.LaurentPolynomial.of(1),
    q = api.q;
  expect(canonicalMatrix(t.scalar)).toEqual(
    canonicalMatrix([
      [one, q],
      [zero, one],
    ]),
  );
  expect(canonicalMatrix(t.L)).toEqual(
    canonicalMatrix([
      [one, zero],
      [zero, q.pow(4).sub(q.pow(2))],
    ]),
  );
  expect(canonicalMatrix(t.omega)).toEqual(
    canonicalMatrix([
      [one, q],
      [q, q.pow(4)],
    ]),
  );
  const even = api.iccTable(api.unipotentClasses(api.rootdatum('sp', 4), 2), 1);
  expect(even.dimBu).toEqual([0]);
  expect(even.scalar[0][0].equals(1)).toBe(true);
  expect(even.L[0][0].equals(q.pow(2))).toBe(true);
});

it('retains Clifford Spin components independently of the source element-order model', () => {
  const t = api.iccTable(api.rootdatum('spin', 9), 2);
  const c = t.uc.classes.findIndex((c) => c.partition.join(',') === '5,3,1');
  expect(c).toBeGreaterThanOrEqual(0);
  expect(t.uc.classes[c].componentGroupOrder).toBe(8);
  expect(t.uc.classes[c].componentGroupCenterInvariantFactors).toEqual([2]);
  expect(t.uc.classes[c].componentGroupIsAbelian).toBe(false);
  expect(t.localSystems).toContainEqual([c, 4]);
  expect(t.rowNames[t.localSystems.findIndex(([support]) => support === c)]).toBe('531^(z=-1)');
  const base = api.iccTable(api.rootdatum('so', 9), 1);
  const inflated = api.iccTable(t.uc, 1);
  expect(canonicalMatrix(base.scalar)).toEqual(canonicalMatrix(inflated.scalar));
  expect(canonicalMatrix(base.L)).toEqual(canonicalMatrix(inflated.L));
  expect(inflated.localSystems).toEqual([[c, 0]]);
  expect(inflated.rowNames).toEqual(['531^(so:11,11)']);
  expect(() => t.uc.springerSeries).toThrow(/Springer/);
});

it('validates characteristic branches and series without changing the input root datum', () => {
  const sp = api.rootdatum('sp', 6);
  const odd = api.iccTable(sp, 1, { fieldSize: 3 });
  expect(odd.fieldBranch).toBe(3n);
  expect(odd.group).toBe(sp);
  expect(() => odd.specialize(4)).toThrow(/characteristic.two/);
  const even = api.iccTable(api.unipotentClasses(sp, 2), 1, { fieldSize: 4 });
  expect(even.fieldBranch).toBe(4n);
  expect(() => even.specialize(3)).toThrow(/characteristic/);
  expect(() => api.iccTable(api.rootdatum('spin', 7), 1, { fieldSize: 4 })).toThrow(
    /characteristic.two|odd characteristic/,
  );
  expect(() => api.iccTable(api.rootdatum('pso', 5), 1)).toThrow(/series/);
  expect(() => api.iccTable(sp, 100)).toThrow(/series/);
  expect(() => api.iccTable(sp, -1)).toThrow(/index/);
  expect(() => api.iccTable(sp, 0, { fieldSize: 6 })).toThrow(/prime power/);
});
