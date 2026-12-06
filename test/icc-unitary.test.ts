import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import * as kernel from '../src/unipotent/green/GreenKernel.js';
import { CyclicTypeAValues } from '../src/unipotent/type-a/CyclicTypeAValues.js';
import * as values from '../src/unipotent/type-a/TypeAValues.js';
import { canonicalPolynomial } from './fixtures/canonical.ts';
import { readFixture } from './fixtures/FixtureIO.ts';
import { integralPolynomial } from './fixtures/FixtureTypes.ts';
import {
  verifyICCUnitaryInventory,
  verifyICCUnitarySeries,
} from './fixtures/verify-icc-unitary.ts';

const fixture = readFixture(
  'icc-unitary-a.json',
  new URL('./fixtures/oracles/icc-unitary-a.json', import.meta.url),
);
const canonicalMatrix = (matrix: readonly (readonly api.ValuePolynomial[])[]) =>
  matrix.map((row) => row.map(canonicalPolynomial));
it('pins literal unitary ICC matrices, effective source indices and geometric pullbacks', () =>
  verifyICCUnitaryInventory(fixture));

// The first ICC request precedes both reduced mathematical caches in this file.
it('shares cyclic ICC and unitary Green factors while keeping preferred-extension signs distinct', () => {
  const solve = vi.spyOn(kernel, 'greenFactorization');
  const transform = vi.spyOn(kernel, 'transformGreenRows').mockImplementation(() => {
    throw new Error('Green transform blocked');
  });
  const allValues = vi.spyOn(values, 'typeAValueData').mockImplementation(() => {
    throw new Error('Values blocked');
  });
  const cyclic = vi.spyOn(CyclicTypeAValues.prototype, 'exactTable').mockImplementation(() => {
    throw new Error('Cyclic values blocked');
  });
  try {
    const group = api.rootdatum('su', 6);
    const unitary = api.iccTable(group, 1, { fieldSize: 3 });
    expect(unitary.scalar[0][1].equals(api.q.pow(2).sub(api.q.pow(3)))).toBe(true);
    expect(unitary.scalar[0][2].equals(api.q.pow(3))).toBe(true);
    expect(solve).toHaveBeenCalledTimes(1);
    const split = api.iccTable(api.rootdatum('sl', 6), 1);
    expect(split.scalar[0][1].equals(api.q.pow(2).add(api.q.pow(3)))).toBe(true);
    expect(solve).toHaveBeenCalledTimes(1);
    expect(split.scalar).not.toBe(unitary.scalar);
    transform.mockRestore();
    allValues.mockRestore();
    cyclic.mockRestore();
    api.greenTable(group, { exact: true, fieldSize: 3 });
    api.unipotentValues(group, { exact: true, fieldSize: 3 });
    expect(solve).toHaveBeenCalledTimes(2);
    api.iccTable(group, 0, { fieldSize: 3 });
    expect(solve).toHaveBeenCalledTimes(2);
    const greenFirst = api.rootdatum('su', 8);
    api.greenTable(greenFirst, { exact: true, fieldSize: 3 });
    const count = solve.mock.calls.length;
    for (let i = 0; i < 4; i++) {
      api.iccTable(greenFirst, i, { fieldSize: 3 });
    }
    expect(solve).toHaveBeenCalledTimes(count);
  } finally {
    vi.restoreAllMocks();
  }
});

for (const entry of fixture.cases) {
  for (const series of entry.series) {
    it(
      `${entry.family}${entry.parameters} p=${entry.characteristic} Q=${entry.constructorField} series ${series.series}: full exact ICC matrices and indexing`,
      () => verifyICCUnitarySeries(api, entry, series),
      60000,
    );
  }
}

it('pins the complete U3 preferred-extension transition and both pairings', () => {
  const t = api.iccTable(api.rootdatum('u', 3));
  const q = api.q;
  expect(t.relativeFrobenius).toEqual([1, 0]);
  expect(t.dimBu).toEqual([3, 1, 0]);
  expect(canonicalMatrix(t.scalar)).toEqual(
    canonicalMatrix([
      [api.LaurentPolynomial.of(1), q.neg().add(1), api.LaurentPolynomial.of(1)],
      [api.LaurentPolynomial.of(0), api.LaurentPolynomial.of(1), api.LaurentPolynomial.of(1)],
      [api.LaurentPolynomial.of(0), api.LaurentPolynomial.of(0), api.LaurentPolynomial.of(1)],
    ]),
  );
  const sizes = [
    api.LaurentPolynomial.of(1),
    q.sub(1).mul(q.pow(3).add(1)),
    q.mul(q.pow(2).sub(1)).mul(q.pow(3).add(1)),
  ];
  for (let i = 0; i < sizes.length; i++) {
    expect(t.L[i][i].equals(sizes[i])).toBe(true);
  }
  expect(t.specialize(2).L.map((r, i) => r[i])).toEqual([1n, 9n, 54n]);
  expect(canonicalMatrix(t.omega)).toEqual(
    canonicalMatrix([
      [api.LaurentPolynomial.of(1), q.neg().add(1), api.LaurentPolynomial.of(1)],
      [q.neg().add(1), q.mul(q.sub(1)).mul(q.pow(2).add(1)), q.pow(3).mul(q.sub(1))],
      [api.LaurentPolynomial.of(1), q.pow(3).mul(q.sub(1)), q.pow(6)],
    ]),
  );
});

it('keeps SU6 geometric components while pulling back the effective order-two characters', () => {
  const group = api.rootdatum('su', 6);
  const uc = api.unipotentClasses(group);
  const t = api.iccTable(uc, 1, { fieldSize: 3 });
  expect(t.uc).toBe(uc);
  expect(uc.classes.at(-1)?.componentGroupOrder).toBe(6);
  expect(t.seriesCount).toBe(2);
  expect(t.localSystems).toEqual([
    [3, 0],
    [8, 0],
    [10, 3],
  ]);
  expect(t.rowNames).toEqual(['222^(11)', '42^(11)', '6^(-1)']);
  expect(t.dimBu).toEqual([6, 2, 0]);
  expect(t.relativeFrobenius).toEqual([1, 0]);
  expect(t.scalar[0][1].equals(api.q.pow(2).sub(api.q.pow(3)))).toBe(true);
  expect(t.scalar[0][2].equals(api.q.pow(3))).toBe(true);
  expect(t.scalar[1][2].equals(api.q)).toBe(true);
  expect(t.L[0][0].equals(api.q.pow(3))).toBe(true);
  expect(t.specialize(9).scalar[0][1]).toBe(-648n);
  expect(t.specialize(9).L[0][0]).toBe(729n);
  const fixed = api.iccTable(api.unipotentClasses(group, 3), 1, { fieldSize: 3 });
  expect(fixed.localSystems.at(-1)).toEqual([10, 0]);
  expect(fixed.rowNames.at(-1)).toBe('6^(11)');
  expect(fixed.scalar).toBe(t.scalar);
  const principal = api.iccTable(uc, 0, { fieldSize: 3 });
  const gamma = api.q.pow(4).sub(1).mul(api.q.pow(5).add(1)).mul(api.q.pow(6).sub(1));
  for (let i = 0; i < t.localSystems.length; i++) {
    const c = t.localSystems[i][0];
    expect(principal.L[c][c].equals(integralPolynomial(api, t.L[i][i]).mul(gamma))).toBe(true);
  }
});

it('selects field branches without merging geometric records or colliding series caches', () => {
  const uc = api.unipotentClasses(api.rootdatum('su', 6));
  const two = api.iccTable(uc, 1, { fieldSize: 2 });
  const five = api.iccTable(uc, 1, { fieldSize: 5 });
  expect(two.centralCharacter).toEqual([{ order: 3, exponent: 1 }]);
  expect(five.centralCharacter).toEqual([{ order: 2, exponent: 1 }]);
  expect(two.seriesCount).toBe(3);
  expect(five.seriesCount).toBe(6);
  expect(two).not.toBe(five);
  expect(two).toBe(api.iccTable(uc, 1, { fieldSize: 2n }));
  const eight = api.iccTable(uc, 1, { fieldSize: 8 });
  expect(two).not.toBe(eight);
  expect(two.scalar).toBe(eight.scalar);
  expect(two.uc).toBe(eight.uc);
  expect(two.fieldBranch).toBe(2n);
  expect(eight.fieldBranch).toBe(8n);
  expect(() => two.specialize(5)).toThrow(/branch/);
  expect(two.specialize(8).fieldBranch).toBe(2n);
  const generic = api.iccTable(uc);
  expect(generic.seriesCount).toBe(2);
  expect(generic.fieldBranch).toBeUndefined();
  expect(generic.specialize(5).uc).toBe(uc);
  expect(api.iccTable(uc, 1).scalar).toBe(five.scalar);
  expect(() => api.iccTable(uc, 2)).toThrow(/series/);
  expect(new api.ICCTable(uc, 1, { fieldSize: 2 }).scalar).toBe(two.scalar);
});

it('removes defining-prime components and validates fields before using a cached branch', () => {
  const G = api.rootdatum('su', 3);
  expect(api.iccTable(G).seriesCount).toBe(1);
  const uc = api.unipotentClasses(G, 3);
  expect(api.iccTable(uc, 0, { fieldSize: 3 }).seriesCount).toBe(1);
  expect(() => api.iccTable(uc, 1, { fieldSize: 3 })).toThrow(/series/);
  expect(() => api.iccTable(uc, 0, { fieldSize: 2 })).toThrow(/characteristic/);
  const orderThree = api.iccTable(G, 1, { fieldSize: 2 });
  expect(orderThree.specialize(5).scalar[0][0]).toBe(1n);
  expect(() => orderThree.specialize(4)).toThrow(/Frobenius-stable/);
  const principal = api.iccTable(G, 0, { fieldSize: 2 });
  expect(() => principal.specialize(4)).toThrow(/branch/);
  for (const Q of [0, 1, -2, 6, 2.5, NaN, Infinity, Number.MAX_SAFE_INTEGER + 1]) {
    expect(() => api.iccTable(G, 0, { fieldSize: Q })).toThrow(RangeError);
  }
  for (const series of [-1, 0.5, NaN, Infinity]) {
    expect(() => api.iccTable(G, series, { fieldSize: 2 })).toThrow(/series index/);
  }
});

it('snapshots mutable constructor options and shares only immutable mathematical factors', () => {
  const G = api.rootdatum('su', 6);
  const options = { fieldSize: 3 };
  const t = api.iccTable(G, 1, options);
  options.fieldSize = 5;
  expect(t.specialize(9).fieldBranch).toBe(3n);
  expect(() => t.specialize(5)).toThrow(/branch/);
  const changed = api.iccTable(G, 1, options);
  expect(changed.seriesCount).toBe(6);
  expect(changed).not.toBe(t);
  expect(changed.scalar).toBe(t.scalar);
  const split = api.iccTable(api.rootdatum('sl', 6), 1, { fieldSize: 7 });
  expect(split.seriesCount).toBe(6);
  expect(() => split.specialize(3)).toThrow(/branch/);
  expect(split.specialize(13).fieldBranch).toBe(7n);
  const torus = api.iccTable(api.torus(2), 0, { fieldSize: 3 });
  expect(torus.specialize(2).scalar).toEqual([[1n]]);
  expect(torus.relativeFrobenius).toBeUndefined();
});
