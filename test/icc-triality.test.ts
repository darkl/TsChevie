import { readFixture } from './fixtures/FixtureIO.ts';
import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import * as kernel from '../src/unipotent/green/GreenKernel.js';
import * as classical from '../src/unipotent/classical/ClassicalFamily.js';
import { canonicalPolynomial } from './fixtures/canonical.ts';
import { trialityCharacterInput } from './fixtures/verify-triality-characters.ts';
import {
  verifyTrialityClassFields,
  verifyICCTrialityInventory,
  verifyICCTrialitySeries,
} from './fixtures/verify-icc-triality.ts';
const fixture = readFixture('icc-triality.json', new URL('./fixtures/oracles/icc-triality.json', import.meta.url));

it('keeps class queries lazy and reuses triality ICC factors before and after Green requests', () => {
  const solve = vi.spyOn(kernel, 'greenFactorization');
  const transform = vi.spyOn(kernel, 'transformGreenRows').mockImplementation(() => {
    throw new Error('Green transform blocked');
  });
  const values = vi.spyOn(classical, 'classicalValueData').mockImplementation(() => {
    throw new Error('Value construction blocked');
  });
  try {
    const input = api.rootdatum('3D4sc');
    const uc = api.unipotentClasses(input);
    expect(uc.classes).toHaveLength(6);
    expect(uc.springerSeries).toHaveLength(1);
    expect(solve).not.toHaveBeenCalled();
    const t = api.iccTable(uc);
    expect(solve).toHaveBeenCalledTimes(1);
    expect(api.iccTable(api.rootdatum('3D4')).scalar).toBe(t.scalar);
    const inverse = trialityCharacterInput(api, { family: '3gpin8', orientation: 1 });
    expect(api.iccTable(inverse).scalar).toBe(t.scalar);
    expect(api.iccTable(inverse).relativeFrobenius).toEqual([3, 0, 2, 1]);
    expect(solve).toHaveBeenCalledTimes(1);
    transform.mockRestore();
    values.mockRestore();
    api.greenTable(uc);
    api.unipotentValues(uc);
    expect(solve).toHaveBeenCalledTimes(1);
    const even = api.unipotentClasses(api.rootdatum('3D4'), 2);
    api.greenTable(even);
    const before = solve.mock.calls.length;
    api.iccTable(even, 0);
    api.iccTable(even, 1);
    expect(solve).toHaveBeenCalledTimes(before);
  } finally {
    vi.restoreAllMocks();
  }
});

it('pins exact triality ICC matrices and independently transported geometric component indices', () =>
  verifyICCTrialityInventory(fixture));
for (const entry of fixture.cases) {
  for (const series of entry.series) {
    it(`${entry.family} orientation=${entry.orientation} p=${entry.characteristic} series ${series.series}: exact ICC coefficients and preferred labels`, () =>
      verifyICCTrialitySeries(api, entry, series));
  }
}

it('checks the odd principal trivial/reflection omega coefficients independently', () => {
  const q = api.q;
  const expected = [
    q.pow(24),
    q.pow(14).neg().add(q.pow(16).mul(2)).sub(q.pow(18)).add(q.pow(22)),
    q.pow(18).sub(q.pow(20)).add(q.pow(22)),
  ];
  for (const entry of fixture.cases.filter((c) => c.characteristic !== 2)) {
    const t = api.iccTable(
      api.unipotentClasses(trialityCharacterInput(api, entry), entry.characteristic),
    );
    const trivial = t.columnNames.indexOf('.4'),
      reflection = t.columnNames.indexOf('1.3');
    expect(trivial).toBeGreaterThanOrEqual(0);
    expect(reflection).toBeGreaterThanOrEqual(0);
    const actual = [
      t.omega[trivial][trivial],
      t.omega[reflection][reflection],
      t.omega[trivial][reflection],
    ];
    expect(actual.map(canonicalPolynomial)).toEqual(expected.map(canonicalPolynomial));
    expect(t.omega[reflection][trivial].equals(expected[2])).toBe(true);
  }
});

it('retains the characteristic-two cuspidal ICC normalization independently of its Green q^2 shift', () => {
  const q = api.q;
  for (const entry of fixture.cases.filter((c) => c.characteristic === 2)) {
    const input = trialityCharacterInput(api, entry),
      uc = api.unipotentClasses(input, 2),
      t = api.iccTable(uc, 1, { fieldSize: 4 });
    expect(t.seriesCount).toBe(2);
    expect(t.relativeRank).toBe(0);
    expect(t.relativeCartan).toEqual([]);
    expect(t.relativeFrobenius).toBeUndefined();
    expect(t.levi).toEqual([0, 1, 2, 3]);
    expect(t.columnNames).toEqual(['Id']);
    expect(t.dimBu).toEqual([0]);
    expect(t.scalar[0][0].equals(1)).toBe(true);
    expect(t.L[0][0].equals(q.pow(8))).toBe(true);
    expect(t.omega[0][0].equals(q.pow(8))).toBe(true);
    expect(t.specialize(2).L[0][0]).toBe(256n);
    expect(t.specialize(8).L[0][0]).toBe(8n ** 8n);
    expect(() => t.specialize(3)).toThrow(/characteristic/);
  }
});

it('keeps full simply connected V4 components while their fixed local system is geometric index three', () => {
  for (const entry of fixture.cases.filter((c) => c.family === '3D4sc' && c.characteristic !== 2)) {
    const input = trialityCharacterInput(api, entry),
      uc = api.unipotentClasses(input, entry.characteristic),
      t = api.iccTable(uc);
    expect(t.uc).toBe(uc);
    expect(t.group).toBe(input.W);
    expect(t.coset).toBe(input);
    expect(uc.classes.map((c) => c.componentGroupOrder)).toEqual([1, 1, 2, 4, 4, 4]);
    expect(t.localSystems).toEqual(uc.springerSeries[0].localSystems);
    for (const c of [3, 4, 5]) {
      expect(uc.classes[c].componentGroupInvariantFactors).toEqual([2, 2]);
      expect(t.localSystems.filter(([support]) => support === c)).toEqual([[c, 3]]);
    }
    let fieldSize = 3;

    if (entry.characteristic === 5) {
      fieldSize = 5;
    }

    expect(uc.rationalClassCounts(fieldSize)).toEqual([1, 1, 2, 1, 1, 1]);
  }
});

it('preserves paired integral basis changes and validates ICC series and field branches', () => {
  const source = api.rootdatum('3D4sc');
  const W = new api.RootDatum(
    source.W.simpleroots.map((row) => row.map((x, i) => (i === 1 ? x + row[0] : x))),
    source.W.simplecoroots.map((row) => row.map((x, i) => (i === 0 ? x - row[1] : x))),
  );
  const input = api.spets(W, [1, 3, 2, 0]),
    uc = api.unipotentClasses(input, 3),
    t = api.iccTable(uc);
  expect(t.group).toBe(W);
  expect(t.coset).toBe(input);
  const ordinary = api.iccTable(api.unipotentClasses(source, 3));
  for (const key of ['scalar', 'L', 'omega'] as const) {
    expect(t[key].map((row) => row.map(canonicalPolynomial))).toEqual(
      ordinary[key].map((row) => row.map(canonicalPolynomial)),
    );
  }
  expect(() => api.iccTable(uc, 1)).toThrow(/series/);
  expect(() => api.iccTable(uc, -1)).toThrow(/index/);
  expect(() => t.specialize(5)).toThrow(/characteristic/);
  expect(() => api.iccTable(uc, 0, { fieldSize: 4 })).toThrow(/characteristic/);
  expect(() => api.iccTable(api.unipotentClasses(source, 2), 2)).toThrow(/series/);
});

it('reads triality field metadata from exact fixtures without constructing values or factors', () => {
  const factors = vi.spyOn(kernel, 'greenFactorization').mockImplementation(() => {
    throw new Error('Factors blocked');
  });
  const values = vi.spyOn(classical, 'classicalValueData').mockImplementation(() => {
    throw new Error('Values blocked');
  });
  try {
    for (const entry of fixture.cases) {
      verifyTrialityClassFields(api, entry);
    }
    expect(factors).not.toHaveBeenCalled();
    expect(values).not.toHaveBeenCalled();
  } finally {
    vi.restoreAllMocks();
  }
});
