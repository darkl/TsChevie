import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import * as classical from '../src/unipotent/classical/ClassicalFamily.js';
import { SpinValues } from '../src/unipotent/classical/isogeny/SpinValues.js';
import * as kernel from '../src/unipotent/green/GreenKernel.js';
import { canonicalPolynomial } from './fixtures/canonical.ts';
import { readFixture, requiredFixture } from './fixtures/FixtureIO.ts';
import {
  representativeICCTwistedDCases,
  verifyICCTwistedDSeries,
} from './fixtures/verify-icc-twisted-d.ts';
const fixture = readFixture(
  'icc-twisted-d.json',
  new URL('./fixtures/oracles/icc-twisted-d.json', import.meta.url),
);
const canonicalMatrix = (matrix: readonly (readonly api.ValuePolynomial[])[]) =>
  matrix.map((row) => row.map(canonicalPolynomial));

for (const entry of representativeICCTwistedDCases(fixture.cases)) {
  for (const s of entry.series) {
    it(
      `representative ${entry.family} 2D${entry.rank} p=${entry.characteristic} Q=${entry.constructorField} series ${s.series}: exact coefficients`,
      () => verifyICCTwistedDSeries(api, entry, s),
      60000,
    );
  }
}

it('shares the preferred-extension Green factorization without constructing value transforms', () => {
  const solve = vi.spyOn(kernel, 'greenFactorization');
  const transform = vi.spyOn(kernel, 'transformGreenRows').mockImplementation(() => {
    throw new Error('Green transform blocked');
  });
  const values = vi.spyOn(classical, 'classicalValueData').mockImplementation(() => {
    throw new Error('Classical values blocked');
  });
  const spin = vi.spyOn(SpinValues.prototype, 'exactTable').mockImplementation(() => {
    throw new Error('Spin values blocked');
  });
  try {
    const principal = api.iccTable(api.rootdatum('pso-', 8));
    const count = solve.mock.calls.length;
    expect(api.iccTable(api.rootdatum('so-', 8)).scalar).toBe(principal.scalar);
    expect(api.iccTable(api.rootdatum('spin-', 8)).scalar).toBe(principal.scalar);
    expect(solve).toHaveBeenCalledTimes(count);
    const group = api.rootdatum('spin-', 10);
    const uc = api.unipotentClasses(group);
    const t = api.iccTable(uc, 0, { fieldSize: 3 });
    for (let i = 1; i < t.seriesCount; i++) {
      api.iccTable(uc, i, { fieldSize: 3 });
    }
    const before = solve.mock.calls.length;
    transform.mockRestore();
    values.mockRestore();
    spin.mockRestore();
    api.greenTable(uc, { exact: true, fieldSize: 3 });
    api.unipotentValues(uc, { fieldSize: 3 });
    expect(solve).toHaveBeenCalledTimes(before);
  } finally {
    vi.restoreAllMocks();
  }
}, 60000);

it('keeps preferred-extension order and the nonprincipal signed-character order distinct', () => {
  const t = api.iccTable(api.rootdatum('so-', 8));
  expect(t.columnNames.slice(0, 4)).toEqual(['1111.', '111.1', '211.', '11.2']);
  expect(t.columnNames.some((name) => name.endsWith('+') || name.endsWith('-'))).toBe(false);
  expect(t.relativeFrobenius).toEqual([1, 0, 2, 3]);
  const other = api.iccTable(t.uc, 1);
  expect(other.columnNames).toEqual(['11.', '1.1', '.11', '2.', '.2']);
  expect(other.relativeFrobenius).toBeUndefined();
  expect(other.levi).toEqual([0, 1]);
  expect(other.relativeRank).toBe(2);
});

it('uses q times graph inversion on the geometric C4 center, rather than the source V4 regular component', () => {
  for (const r of [5, 7]) {
    const input = api.rootdatum('spin-', 2 * r);
    const uc = api.unipotentClasses(input);
    const regular = uc.classes.findIndex((c) => c.dimBu === 0);
    expect(uc.classes[regular].componentGroupInvariantFactors).toEqual([4]);
    // The volume has order four. The graph sends it to its inverse, so
    // a faithful character is stable exactly when -q = 1 modulo four.
    const expectedStable = (Q: number): boolean => (-Q - 1) % 4 === 0;
    expect(expectedStable(3)).toBe(true);
    expect(expectedStable(9)).toBe(false);
    const q3 = api.iccTable(uc, 1, { fieldSize: 3 });
    const q9 = api.iccTable(uc, 1, { fieldSize: 9 });
    const formal = api.iccTable(uc, 1);
    expect(q3.seriesCount).toBe(6);
    expect(q9.seriesCount).toBe(2);
    expect(formal.seriesCount).toBe(2);
    expect(q3.localSystems).toContainEqual([regular, 0]);
    expect(q9.localSystems).toContainEqual([regular, 0]);
    expect(q3.scalar).toBe(q9.scalar);
    expect(q3.uc).toBe(uc);
    expect(q3.coset).toBe(input);
    expect(uc.classes[regular].componentGroupOrder).toBe(4);
    expect(() => api.iccTable(uc, 2)).toThrow(/series/);
    expect(() => api.iccTable(uc, 2, { fieldSize: 9 })).toThrow(/series/);
    expect(() => q3.specialize(9)).toThrow(/catalog|branch/);
    expect(() => q9.specialize(3)).toThrow(/catalog|branch/);
    const faithful = api.iccTable(uc, 2, { fieldSize: 3 });
    expect(() => faithful.specialize(9)).toThrow(/stable|branch/);
    expect(formal.specialize(3).fieldBranch).toBeUndefined();
  }
  for (const r of [4, 6]) {
    const input = api.rootdatum('spin-', 2 * r);
    const uc = api.unipotentClasses(input);
    const regular = uc.classes.findIndex((c) => c.dimBu === 0);
    expect(uc.classes[regular].componentGroupInvariantFactors).toEqual([2, 2]);
    // On C2 x C2 the graph swaps the two faithful central characters;
    // odd q acts trivially, leaving only the SO-inflated series.
    expect(api.iccTable(uc, 1, { fieldSize: 3 }).seriesCount).toBe(2);
    expect(api.iccTable(uc, 1, { fieldSize: 9 }).seriesCount).toBe(2);
  }
}, 60000);

it('normalizes the faithful Spin minus ten A1 block without a Green half-power', () => {
  const t = api.iccTable(api.rootdatum('spin-', 10), 2, { fieldSize: 3 });
  const one = api.LaurentPolynomial.of(1),
    zero = api.LaurentPolynomial.of(0),
    q = api.q;
  // The A1 determinant-twisted pairing and support dimensions 4,0 give
  // omega = [[q^9,q^12],[q^12,q^17]]. Unit-diagonal factorization fixes P,L.
  expect(t.dimBu).toEqual([4, 0]);
  expect(t.columnNames).toEqual(['11', '2']);
  expect(t.localSystems).toEqual([
    [11, 2],
    [12, 2],
  ]);
  expect(t.centralCharacter).toEqual([{ order: 4, exponent: 1 }]);
  expect(canonicalMatrix(t.scalar)).toEqual(
    canonicalMatrix([
      [one, q.pow(3)],
      [zero, one],
    ]),
  );
  expect(canonicalMatrix(t.L)).toEqual(
    canonicalMatrix([
      [q.pow(9), zero],
      [zero, q.pow(17).sub(q.pow(15))],
    ]),
  );
  expect(canonicalMatrix(t.omega)).toEqual(
    canonicalMatrix([
      [q.pow(9), q.pow(12)],
      [q.pow(12), q.pow(17)],
    ]),
  );
  const conjugate = api.iccTable(t.uc, 3, { fieldSize: 3 });
  expect(conjugate.scalar).toBe(t.scalar);
  expect(conjugate.L).toBe(t.L);
  expect(conjugate.localSystems).toEqual([
    [11, 3],
    [12, 3],
  ]);
  const cusp = api.iccTable(t.uc, 4, { fieldSize: 3 });
  expect(cusp.dimBu).toEqual([1]);
  expect(cusp.L[0][0].equals(q.pow(13))).toBe(true);
});

it('uses the actual central-torus quotient while retaining the original ambient Frobenius', () => {
  for (const [name, quotient] of [
    ['gspin-', 'so-'],
    ['gpin-', 'pso-'],
    ['cso-', 'pso-'],
  ] as const) {
    let input: api.RootDatumCoset;
    if (name === 'cso-') {
      const reference = requiredFixture(
        fixture.cases.find((c) => c.family === name && c.rank === 4),
      );
      input = api.spets(api.rootdatum('cso', 8), reference.F);
    } else {
      input = api.rootdatum(name, 8);
    }
    let series = 0;

    if (name === 'gspin-') {
      series = 1;
    }

    const t = api.iccTable(input, series);
    expect(t.group).toBe(input.W);
    expect(t.coset).toBe(input);
    expect(canonicalMatrix(t.scalar)).toEqual(
      canonicalMatrix(api.iccTable(api.rootdatum(quotient, 8), series).scalar),
    );
    if (series === 0) {
      expect(t.relativeFrobenius).toEqual([1, 0, 2, 3]);
    } else {
      expect(t.relativeFrobenius).toBeUndefined();
    }
  }
});

it('validates odd-characteristic ICC branches and keeps even order-two ICC explicit', () => {
  const input = api.rootdatum('so-', 8);
  const t = api.iccTable(api.unipotentClasses(input, 3), 1, { fieldSize: 9 });
  expect(t.specialize(3).characteristic).toBe(3);
  expect(() => t.specialize(5)).toThrow(/characteristic/);
  expect(() => api.iccTable(input, 0, { fieldSize: 4 })).toThrow(/characteristic/);
  const even = api.iccTable(api.unipotentClasses(input, 2), 1);
  expect(even.rowNames).toEqual(['62^(11)']);
  expect(even.columnNames).toEqual(['Id']);
  expect(even.L[0][0].equals(api.q.pow(8))).toBe(true);
  expect(even.omega[0][0].equals(api.q.pow(8))).toBe(true);
  expect(() => even.specialize(9)).toThrow(/characteristic/);
});
