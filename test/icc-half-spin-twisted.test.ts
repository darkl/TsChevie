import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import * as classical from '../src/unipotent/classical/ClassicalFamily.js';
import { SpinValues } from '../src/unipotent/classical/isogeny/SpinValues.js';
import * as kernel from '../src/unipotent/green/GreenKernel.js';
import { canonicalPolynomial } from './fixtures/canonical.ts';
import { readFixture, requiredFixture } from './fixtures/FixtureIO.ts';
import { halfSpinGroup, halfSpinInput } from './fixtures/verify-half-spin-values.ts';
import {
  verifyICCHalfSpinTwistedInventory,
  verifyICCHalfSpinTwistedSeries,
} from './fixtures/verify-icc-half-spin-twisted.ts';
const fixture = readFixture(
  'icc-half-spin-twisted.json',
  new URL('./fixtures/oracles/icc-half-spin-twisted.json', import.meta.url),
);
const canonicalMatrix = (matrix: readonly (readonly api.ValuePolynomial[])[]) =>
  matrix.map((row) => row.map(canonicalPolynomial));

it('keeps class queries lazy and reuses transported half-spin Green factors in both request orders', () => {
  const solve = vi.spyOn(kernel, 'greenFactorization');
  const transform = vi.spyOn(kernel, 'transformGreenRows').mockImplementation(() => {
    throw new Error('Green transform blocked');
  });
  const values = vi.spyOn(classical, 'classicalValueData').mockImplementation(() => {
    throw new Error('Value construction blocked');
  });
  const spin = vi.spyOn(SpinValues.prototype, 'exactTable').mockImplementation(() => {
    throw new Error('Spin values blocked');
  });
  try {
    const first = fixture.cases[0],
      input = halfSpinInput(api, first),
      uc = api.unipotentClasses(input);
    expect(uc.classes.length).toBe(first.geometricClasses.length);
    expect(solve).not.toHaveBeenCalled();
    const principal = api.iccTable(uc);
    expect(solve).toHaveBeenCalledTimes(1);
    expect(api.iccTable(api.rootdatum('pso-', 8)).scalar).toBe(principal.scalar);
    const faithful = api.iccTable(uc, 1);
    expect(solve).toHaveBeenCalledTimes(2);
    expect(api.iccTable(api.rootdatum('so-', 8), 1).scalar).toBe(faithful.scalar);
    const other = fixture.cases.find(
      (c) => c.orientation === 1 && c.characteristic === 0 && c.constructorField === 1,
    );
    expect(api.iccTable(halfSpinInput(api, requiredFixture(other)), 1).scalar).toBe(
      faithful.scalar,
    );
    expect(solve).toHaveBeenCalledTimes(2);
    transform.mockRestore();
    values.mockRestore();
    spin.mockRestore();
    api.greenTable(uc, { exact: true });
    api.unipotentValues(uc);
    expect(solve).toHaveBeenCalledTimes(2);
    const next = api.unipotentClasses(halfSpinInput(api, requiredFixture(other)), 3);
    api.greenTable(next, { exact: true });
    const before = solve.mock.calls.length;
    api.iccTable(next, 0);
    api.iccTable(next, 1);
    expect(solve).toHaveBeenCalledTimes(before);
  } finally {
    vi.restoreAllMocks();
  }
});

it('pins exact root-frame, central-character and geometric-index certificates', () =>
  verifyICCHalfSpinTwistedInventory(fixture));
for (const entry of fixture.cases) {
  for (const s of entry.series) {
    it(`half-spin preserving orientation=${entry.orientation} p=${entry.characteristic} Q=${entry.constructorField} series ${s.series}: exact ICC coefficients and indices`, () =>
      verifyICCHalfSpinTwistedSeries(api, entry, s));
  }
}

it('uses the preferred canonical relative frame while transporting Levi and geometric supports to the caller', () => {
  for (const entry of fixture.cases.filter(
    (c) => c.characteristic === 0 && c.constructorField === 1,
  )) {
    const input = halfSpinInput(api, entry),
      uc = api.unipotentClasses(input);
    const principal = api.iccTable(uc),
      faithful = api.iccTable(uc, 1);
    expect(principal.coset).toBe(input);
    expect(principal.group).toBe(input.W);
    expect(principal.relativeFrobenius).toEqual([1, 0, 2, 3]);
    expect(principal.columnNames).toEqual([
      '1111.',
      '111.1',
      '211.',
      '11.2',
      '21.1',
      '22.',
      '31.',
      '3.1',
      '4.',
    ]);
    expect(faithful.columnNames).toEqual(['11.', '1.1', '.11', '2.', '.2']);
    expect(faithful.relativeFrobenius).toBeUndefined();
    expect(faithful.levi).toEqual(
      entry.rootFrameTransport.rootPermutation.slice(0, 2).sort((a, b) => a - b),
    );
    expect(faithful.relativeCartan).toEqual([
      [2, -2],
      [-1, 2],
    ]);
    expect(api.iccTable(halfSpinGroup(api, entry), 1).relativeCartan).toEqual([
      [2, -1],
      [-2, 2],
    ]);
    const regular = uc.classes.findIndex((c) => c.dimBu === 0);
    expect(uc.classes[regular].componentGroupInvariantFactors).toEqual([2]);
    expect(principal.localSystems).toContainEqual([regular, 0]);
    expect(faithful.localSystems).toContainEqual([regular, 1]);
    expect(faithful.rowNames.some((name) => name.endsWith('^(z=-1)'))).toBe(true);
    const normalized = new api.RootDatum(
      entry.rootFrameTransport.normalizedRoots,
      entry.rootFrameTransport.normalizedCoroots,
    );
    const source = api.spets(normalized, [1, 0, 2, 3]);
    for (const t of [principal, faithful]) {
      const control = api.iccTable(source, t.series);
      for (const key of ['scalar', 'L', 'omega'] as const) {
        expect(canonicalMatrix(t[key])).toEqual(canonicalMatrix(control[key]));
      }
    }
  }
});

it('retains the distinct half-spin central kernels and stable odd-field catalogs', () => {
  const phases: number[] = [];
  for (const entry of fixture.cases.filter(
    (c) => c.characteristic === 0 && c.constructorField === 1,
  )) {
    const input = halfSpinInput(api, entry),
      uc = api.unipotentClasses(input);
    const formal = api.iccTable(uc, 1),
      q3 = api.iccTable(uc, 1, { fieldSize: 3 }),
      q9 = api.iccTable(uc, 1, { fieldSize: 9 });
    expect(formal.seriesCount).toBe(2);
    expect(q3.seriesCount).toBe(2);
    expect(q9.seriesCount).toBe(2);
    expect(q3.scalar).toBe(q9.scalar);
    expect(formal.scalar).toBe(q3.scalar);
    expect(q3.specialize(9).fieldBranch).toBe(3n);
    expect(q9.specialize(3).fieldBranch).toBe(9n);
    expect(formal.centralCharacter).toEqual(entry.series[1].centralCharacter);
    expect(formal.centralCharacter[1]).toEqual({ order: 2, exponent: 1 });
    phases.push(entry.centralKernel.phase);
    expect(() => api.spets(input.W, [1, 0, 2, 3])).toThrow(
      /integral|integer|lattice|Frobenius|preserve/,
    );
    expect(() => formal.specialize(4)).toThrow(/odd|characteristic/);
  }
  expect(phases.sort((a, b) => a - b)).toEqual([-1, 1]);
});

it('preserves paired ambient basis changes and a direct central torus without changing the ICC factors', () => {
  for (const entry of fixture.cases.filter(
    (c) => c.characteristic === 0 && c.constructorField === 1,
  )) {
    const input = halfSpinInput(api, entry);
    const changed = new api.RootDatum(
      input.W.simpleroots.map((row) => row.map((x, i) => (i === 1 ? x + row[0] : x))),
      input.W.simplecoroots.map((row: readonly number[]) =>
        row.map((x: number, i: number) => (i === 0 ? x - row[1] : x)),
      ),
    );
    const basis = api.spets(changed, entry.simplePermutation);
    const torus = api.spets(input.W.product(api.torus(1)), entry.simplePermutation);
    for (const candidate of [basis, torus]) {
      const uc = api.unipotentClasses(candidate, 3);
      for (const i of [0, 1]) {
        const t = api.iccTable(uc, i),
          control = api.iccTable(api.unipotentClasses(input, 3), i);
        expect(t.group).toBe(candidate.W);
        expect(t.coset).toBe(candidate);
        expect(t.localSystems).toEqual(control.localSystems);
        expect(t.centralCharacter).toEqual(control.centralCharacter);
        for (const key of ['scalar', 'L', 'omega'] as const) {
          expect(canonicalMatrix(t[key])).toEqual(canonicalMatrix(control[key]));
        }
      }
    }
  }
});

it('validates series and defining primes for kernel-preserving twists', () => {
  const input = halfSpinInput(api, fixture.cases[0]),
    uc = api.unipotentClasses(input, 3),
    t = api.iccTable(uc, 1);
  expect(() => api.iccTable(uc, 2)).toThrow(/series/);
  expect(() => api.iccTable(uc, -1)).toThrow(/index/);
  expect(() => t.specialize(5)).toThrow(/characteristic/);
});

it('transports epsilon labels and both characteristic-two ICC series to the two fixed arms', () => {
  const base = api.unipotentClasses(api.rootdatum('so-', 8), 2);
  for (const orientation of [0, 1]) {
    const e = requiredFixture(fixture.cases.find((c) => c.orientation === orientation));
    const g = halfSpinInput(api, e);
    const uc = api.unipotentClasses(g, 2);
    const suffix = orientation === 0 ? '+' : '-';
    expect(uc.classes.map((x) => x.name)).toEqual([
      '11111111',
      '(22)1111',
      '3311',
      '2222',
      '62',
      '44',
      '(2222)' + suffix,
      '(44)' + suffix,
    ]);
    expect(uc.classes.map((c) => c.epsilonZeroParts)).toEqual([
      [],
      [2],
      [],
      [],
      [],
      [],
      [2, 2],
      [4],
    ]);
    const toActual = [0, 6, 1, 7, 2, 3, 4, 5];
    for (const i of [0, 1]) {
      const source = api.iccTable(base, i);
      const t = api.iccTable(uc, i, { fieldSize: 4 });
      expect(t.coset).toBe(g);
      expect(t.localSystems).toEqual(source.localSystems.map(([c, a]) => [toActual[c], a]));
      expect(t.dimBu).toEqual(source.dimBu);
      expect(t.relativeFrobenius).toEqual(source.relativeFrobenius);
      expect(t.levi).toEqual(source.levi);
      expect(t.centralCharacter.every((x) => x.exponent === 0)).toBe(true);
      for (const key of ['scalar', 'L', 'omega'] as const) {
        expect(canonicalMatrix(t[key])).toEqual(canonicalMatrix(source[key]));
      }
    }
    expect(api.iccTable(uc, 1).rowNames).toEqual(['62^(11)']);
    expect(api.iccTable(uc, 1).specialize(2).L).toEqual([[256n]]);
    // Both class and value APIs must use the transported epsilon
    // supports. Compare each rational column in the paired frame.
    for (const [a, b] of [
      [api.greenTable(base), api.greenTable(uc)],
      [api.unipotentValues(base), api.unipotentValues(uc)],
    ] as const) {
      expect(b.rowNames).toEqual(a.rowNames);
      for (const [i, [c, k]] of a.classes.entries()) {
        const j = b.classes.findIndex(([d, l]) => d === toActual[c] && l === k);
        expect(j).toBeGreaterThanOrEqual(0);
        expect(b.cardClass[j].toString()).toBe(a.cardClass[i].toString());
        expect(b.scalar.map((row) => row[j].toString())).toEqual(
          a.scalar.map((row) => row[i].toString()),
        );
      }
    }
    expect(() => api.iccTable(uc, 2)).toThrow(/series/);
  }
});
