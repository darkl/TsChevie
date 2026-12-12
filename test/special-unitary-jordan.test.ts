import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import * as linear from '../src/unipotent/class-functions/GeneralLinearClasses.js';
import {
  verifyMixedUnitarySplitting,
  verifyRegularUnitarySplitting,
} from './fixtures/verify-special-unitary-jordan.ts';

it('separates scalar choices from the SU labels of a regular Jordan block', () =>
  verifyRegularUnitarySplitting(api));

it('changes the splitting index while keeping the same mixed determinant equation', () =>
  verifyMixedUnitarySplitting(api));

it('keeps different partitions on equal-size orbits distinguishable', () => {
  const catalog = api.specialUnitaryClassTypes(api.rootdatum('su', 4), { scope: 'all' });
  const family = (partition: readonly number[]) =>
    catalog.classInfo({
      primary: [
        { degree: 1, partition: [2] },
        { degree: 1, partition },
      ],
    });
  const same = family([2]);
  const different = family([1, 1]);
  // Of the eight ordered solutions of (xy)^2 = 1 in C4, four have x=y.
  expect(same.determinantOneMultiplicity.evaluate(3).toBigInt()).toBe(2n);
  expect(different.determinantOneMultiplicity.evaluate(3).toBigInt()).toBe(4n);
  expect(same.labelsAt(3)).toHaveLength(2);
  expect(different.labelsAt(3)).toHaveLength(1);
  expect(same.classMultiplicity.evaluate(3).toBigInt()).toBe(4n);
  expect(different.classMultiplicity.evaluate(3).toBigInt()).toBe(4n);
});

it('uses the unitary determinant on a period-two primary and excludes its shorter returns', () => {
  const catalog = api.specialUnitaryClassTypes(api.rootdatum('su', 4), { scope: 'all' });
  const primary = [{ degree: 2, partition: [2] }];
  const info = catalog.classInfo({ primary });
  const x = { kind: 'eigenvalue', name: 'x1', degree: 2 };
  expect(info.parameter.determinant).toEqual({
    kind: 'product',
    factors: [
      { kind: 'power', value: x, exponent: 2 },
      { kind: 'power', value: { kind: 'frobenius', value: x, power: 1 }, exponent: -2 },
    ],
  });
  // x^(2(1-q))=1 has 2(q-1) roots for odd q. Remove the
  // fourth roots of unity in the norm-one group and divide by two.
  expect(info.classExists(3)).toBe(false);
  expect(info.determinantOneMultiplicity.evaluate(5).toBigInt()).toBe(3n);
  expect(info.classMultiplicity.evaluate(5).toBigInt()).toBe(6n);
  const s = info.semisimplePart({ fieldSize: 5, eigenvalues: { x1: new api.Rational(1, 8) } });
  expect(catalog.weightFrame.map((w) => s.evaluate(w).toString())).toEqual([
    '1/8',
    '1/8',
    '3/8',
    '3/8',
  ]);
  expect(info.centralizerOrder.evaluate(5).toBigInt()).toBe(200n);
});

it('counts all SU classes symbolically without generating individual profiles', () => {
  const profiles = vi.spyOn(linear, 'linearPrimaryProfiles');
  try {
    const catalog = api.specialUnitaryClassTypes(api.rootdatum('su', 4), { scope: 'all' });
    const term = (order: number, coefficients: number[]) => ({
      order,
      polynomial: new api.RationalLaurentPolynomial(new api.LaurentPolynomial(coefficients)),
    });
    expect(catalog.classCountFormula.terms).toEqual([
      term(1, [2, 3, 1, 1]),
      term(2, [3, 3]),
      term(4, [12]),
    ]);
    expect(catalog.classCount(3)).toBe(71n);
    expect(profiles).not.toHaveBeenCalled();
  } finally {
    vi.restoreAllMocks();
  }
});

it('keeps the default regular scope, class labels and field validation distinct', () => {
  const G = api.rootdatum('su', 4);
  const regular = api.specialUnitaryClassTypes(G);
  const all = api.specialUnitaryClassTypes(G, { scope: 'all' });
  expect(all.scope).toBe('all');
  expect(all.coset).toBe(G);
  expect(all.group).toBe(G.W);
  expect(all.weightFrame).toEqual(regular.weightFrame);
  for (const entry of regular.classTypes) {
    const info = all.classInfo(entry.profile);
    expect(info.isSemisimple).toBe(true);
    expect(info.parameter).toEqual(entry.parameter);
    expect(info.classMultiplicity.terms).toEqual(entry.classMultiplicity.terms);
    expect(info.splittingIndex.evaluate(3).toBigInt()).toBe(1n);
  }
  const profile = { primary: [{ degree: 1, partition: [4] }] };
  expect(() => regular.classInfo(profile)).toThrow(/regular/);
  const info = all.classInfo(profile);
  profile.primary[0].partition[0] = 1;
  expect(info.profile.primary[0].partition).toEqual([4]);
  for (const item of [
    all,
    info,
    info.parameter,
    info.labelsAt(5),
    info.labelsAt(5)[0],
    info.splittingIndex.terms,
  ]) {
    expect(Object.isFrozen(item)).toBe(true);
  }
  expect(() => info.labelsAt(6)).toThrow(RangeError);
  expect(() => all.specialize(6)).toThrow(RangeError);
  expect(() => all.classInfo(profile)).toThrow(RangeError);
  expect(() => api.specialUnitaryClassTypes(api.rootdatum('u', 4), { scope: 'all' })).toThrow(
    RangeError,
  );
});
