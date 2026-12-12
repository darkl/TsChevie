import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import * as linear from '../src/unipotent/class-functions/GeneralLinearClasses.js';
import { integerInverse, multiply, transpose } from '../src/algebra/Matrix.js';
import { canonicalPolynomial } from './fixtures/canonical.ts';
import {
  projectiveUnitaryCounts,
  projectiveUnitaryProfileKey,
} from './fixtures/projective-unitary-orbits.ts';
import {
  verifyProjectiveUnitaryLabels,
  verifyProjectiveUnitaryScalars,
} from './fixtures/verify-projective-unitary-class-types.ts';

it('retains the three rational labels above the scalar-stabilized PGU3(2) spectrum', () =>
  verifyProjectiveUnitaryLabels(api));

it('quotients by norm-one scalars and uses inverse Frobenius on component groups', () =>
  verifyProjectiveUnitaryScalars(api));

it('counts every regular profile and scalar stratum by independent unitary spectra', () => {
  for (const q of [2, 3, 4, 5]) {
    let maximum = 5;
    if (q <= 3) {
      maximum = 6;
    }
    for (let n = 1; n <= maximum; n++) {
      const expected = projectiveUnitaryCounts(n, q);
      const catalog = api.projectiveUnitaryClassTypes(api.rootdatum('psu', n));
      const observed = new Map<string, bigint>();
      let total = 0n;
      for (const entry of catalog.classTypes) {
        const key = projectiveUnitaryProfileKey(entry.profile.primary, entry.profile.scalarOrder);
        expect(entry.classMultiplicity.evaluate(q).toBigInt(), n + ' ' + q + ' ' + key).toBe(
          expected.counts.get(key) ?? 0n,
        );
        expect(entry.classExists(q)).toBe(expected.counts.has(key));
      }
      for (const entry of catalog.specialize(q)) {
        const key = projectiveUnitaryProfileKey(entry.profile.primary, entry.profile.scalarOrder);
        observed.set(key, entry.classMultiplicity);
        total += entry.classMultiplicity;
        expect(entry.centralizerOrder).toBe(expected.centralizers.get(key));
        expect(entry.classSize * entry.centralizerOrder).toBe(
          catalog.groupOrder.evaluate(q).toBigInt(),
        );
      }
      expect(observed).toEqual(expected.counts);
      expect(catalog.classCount(q)).toBe(total);
    }
  }
});

it('has exact q-symbolic totals without visiting profiles or constructing value tables', () => {
  const catalog = api.projectiveUnitaryClassTypes(api.rootdatum('psu', 3));
  expect(
    catalog.classCountFormula.terms.map((t) => [t.order, canonicalPolynomial(t.polynomial)]),
  ).toEqual([
    [
      1,
      [
        [0, '-1', '0'],
        [1, '-1', '0'],
        [2, '1', '0'],
      ],
    ],
    [3, [[0, '2', '0']]],
  ]);
  expect([2, 3, 4, 5].map((q) => catalog.classCount(q))).toEqual([3n, 5n, 11n, 21n]);
  const four = api.projectiveUnitaryClassTypes(api.rootdatum('psu', 4));
  expect(
    four.classCountFormula.terms.map((t) => [t.order, canonicalPolynomial(t.polynomial)]),
  ).toEqual([
    [
      1,
      [
        [0, '1', '0'],
        [1, '-1', '0'],
        [2, '-1', '0'],
        [3, '1', '0'],
      ],
    ],
    [
      2,
      [
        [0, '-1', '0'],
        [1, '1', '0'],
      ],
    ],
    [4, [[0, '2', '0']]],
  ]);
  const profiles = vi.spyOn(linear, 'linearPrimaryProfiles');
  try {
    expect(api.projectiveUnitaryClassTypes(api.rootdatum('psu', 9)).classCount(3) > 0n).toBe(true);
    expect(profiles).not.toHaveBeenCalled();
  } finally {
    vi.restoreAllMocks();
  }
});

it('preserves the full unitary Frobenius and root indices under lattice transport', () => {
  const original = api.rootdatum('psu', 4);
  if (!(original instanceof api.RootDatumCoset)) {
    throw new Error('Expected an adjoint unitary coset');
  }
  const change = [
    [1, 2, 0],
    [0, 1, 3],
    [0, 0, 1],
  ];
  const inverse = integerInverse(change);
  const order = [0, 2, 1];
  const moved = new api.RootDatum(
    multiply(
      order.map((i) => original.W.simpleroots[i]),
      change,
    ),
    multiply(
      order.map((i) => original.W.simplecoroots[i]),
      transpose(inverse),
    ),
  );
  const coset = api.spets(moved, multiply(multiply(inverse, original.F), change));
  const catalog = api.projectiveUnitaryClassTypes(coset);
  const old = api.projectiveUnitaryClassTypes(original);
  const profile = { primary: [{ degree: 4, partition: [1] }], scalarOrder: 1 };
  const at = { fieldSize: 3, eigenvalues: { x1: new api.Rational(1, 80) } };
  const a = old.classInfo(profile).rationalRepresentative(at);
  const b = catalog.classInfo(profile).rationalRepresentative(at);
  expect(catalog.group).toBe(moved);
  expect(catalog.coset).toBe(coset);
  expect(catalog.weightFrame).toEqual(multiply(old.weightFrame, change));
  expect(b.element.toJSON()).toEqual(a.element.pullback(inverse).toJSON());
  expect(b.frobeniusWord).toEqual(a.frobeniusWord.map((i) => order.indexOf(i)));
  expect(b.rationalKey).toBe(a.rationalKey);
});

it('validates adjoint unitary data, regularity, scalar strata and small-field marks', () => {
  for (const G of [
    api.rootdatum('u', 3),
    api.rootdatum('su', 3),
    api.rootdatum('pgl', 3),
    api.rootdatum('slmod', 4, 2),
  ]) {
    expect(() => api.projectiveUnitaryClassTypes(G)).toThrow(/PGU/);
  }
  const catalog = api.projectiveUnitaryClassTypes(api.rootdatum('psu', 3));
  expect(() =>
    catalog.classInfo({ primary: [{ degree: 1, partition: [3] }], scalarOrder: 1 }),
  ).toThrow(/regular/);
  expect(() =>
    catalog.classInfo({ primary: [{ degree: 3, partition: [1] }], scalarOrder: 2 }),
  ).toThrow(/scalar/);
  expect(() => catalog.classCount(6)).toThrow(/prime power/);
  const family = catalog.classInfo({ primary: [{ degree: 3, partition: [1] }], scalarOrder: 1 });
  expect(() =>
    family.representative({ fieldSize: 2, eigenvalues: { x1: new api.Rational(1, 9) } }),
  ).toThrow(/scalar/);
  expect(typeof catalog.expression).toBe('function');
  for (const value of [
    catalog,
    family,
    family.profile,
    family.parameter,
    family.parameter.primary,
    family.conditions,
  ]) {
    expect(Object.isFrozen(value)).toBe(true);
  }
});
