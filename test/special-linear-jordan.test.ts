import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import * as linear from '../src/unipotent/class-functions/GeneralLinearClasses.js';
import { verifyMixedLinearSplitting } from './fixtures/verify-special-linear-jordan.ts';

it('keeps the SL6 determinant fiber fixed as a change of Jordan blocks removes splitting', () =>
  verifyMixedLinearSplitting(api));

it('labels the regular unipotent classes above each admissible scalar in SL4', () => {
  const G = api.rootdatum('sl', 4);
  const catalog = api.specialLinearClassTypes(G, { scope: 'all' });
  const family = catalog.classInfo([{ degree: 1, partition: [4] }]);
  for (const [q, names] of [
    [2, ['']],
    [3, ['11', '2']],
    [5, ['1', 'E4', '-1', 'E4^3']],
  ] as const) {
    // A commuting invertible polynomial has one constant term c, repeated
    // on the diagonal. Its determinant is c^4 independently of the scalar.
    const r = BigInt(names.length);
    expect(family.determinantOneMultiplicity.evaluate(q).toBigInt()).toBe(r);
    expect(family.classMultiplicity.evaluate(q).toBigInt()).toBe(r * r);
    expect(family.centralizerOrder.evaluate(q).toBigInt()).toBe(r * BigInt(q) ** 3n);
    const labels = family.labelsAt(q);
    expect(labels.map((l) => l.name)).toEqual(names);
    const uc = api.unipotentClasses(G, q);
    const regular = uc.classes.findIndex((c) => c.name === '4');
    expect(labels.map((l) => l.power)).toEqual(
      uc
        .rationalClassesAt(q)
        .filter(([i]) => i === regular)
        .map(([, power]) => power),
    );
  }
});

it('keeps the regular default and distinguishes missing markings from a nontrivial index', () => {
  const G = api.rootdatum('sl', 6);
  const coset = api.spets(G);
  const regular = api.specialLinearClassTypes(G);
  const all = api.specialLinearClassTypes(coset, { scope: 'all' });
  expect(all.scope).toBe('all');
  expect(all.group).toBe(G);
  expect(all.coset).toBe(coset);
  expect(all.weightFrame).toEqual(regular.weightFrame);
  expect(
    [...api.specialLinearClassTypes(G, { scope: 'regular' }).classTypes].map((c) => c.name),
  ).toEqual([...regular.classTypes].map((c) => c.name));
  for (const entry of regular.classTypes) {
    const info = all.classInfo(entry.profile);
    expect(info.isSemisimple).toBe(true);
    expect(info.parameter).toEqual(entry.parameter);
    expect(info.classMultiplicity.terms).toEqual(entry.classMultiplicity.terms);
    expect(info.classSize.evaluate(5)).toEqual(
      new api.Rational(entry.classSize.evaluate(5).toBigInt()),
    );
  }

  // Four powers of y and two of x force x=y in the order-three
  // determinant group. There are enough linear factors before this filter.
  const p = [
    { degree: 1, partition: [4] },
    { degree: 1, partition: [2] },
  ];
  expect(() => regular.classInfo(p)).toThrow(/regular/);
  const missing = all.classInfo(p);
  expect(missing.conditions[0].available.evaluate(4).toBigInt()).toBe(3n);
  expect(missing.classExists(4)).toBe(false);
  expect(missing.labelsAt(4)).toEqual([]);
  expect(missing.labelsAt(3)).toHaveLength(2);
  expect(missing.classMultiplicity.evaluate(3).toBigInt()).toBe(4n);
  expect(all.classInfo([{ degree: 1, partition: [1, 1, 1, 1, 1, 1] }]).isSemisimple).toBe(true);
  p[0].partition[0] = 1;
  expect(missing.profile.primary[1].partition).toEqual([4]);
  for (const value of [
    all,
    missing,
    missing.labelsAt(3),
    missing.labelsAt(3)[0],
    missing.parameter,
  ]) {
    expect(Object.isFrozen(value)).toBe(true);
  }
  expect(() => all.classInfo(p)).toThrow(RangeError);
  expect(() => all.specialize(6)).toThrow(RangeError);
  expect(() => api.specialLinearClassTypes(api.rootdatum('slmod', 6, 2), { scope: 'all' })).toThrow(
    RangeError,
  );
  expect(() => api.specialLinearClassTypes(api.rootdatum('su', 6), { scope: 'all' })).toThrow(
    RangeError,
  );
});

it('computes the total symbolically without generating individual SL profiles', () => {
  const profiles = vi.spyOn(linear, 'linearPrimaryProfiles');
  try {
    const catalog = api.specialLinearClassTypes(api.rootdatum('sl', 4), { scope: 'all' });
    // k(GL4) = q^4−q. The corrections of order 2 and 4 use k(GL2) = q²−1
    // and k(GL1) = q−1, with Jordan totients 3 and 12.
    const term = (order: number, coefficients: number[]) => ({
      order,
      polynomial: new api.RationalLaurentPolynomial(new api.LaurentPolynomial(coefficients)),
    });
    expect(catalog.classCountFormula.terms).toEqual([
      term(1, [0, 1, 1, 1]),
      term(2, [3, 3]),
      term(4, [12]),
    ]);
    expect(catalog.classCount(2)).toBe(14n);
    expect(catalog.classCount(3)).toBe(51n);
    expect(catalog.classCount(5)).toBe(185n);
    expect(profiles).not.toHaveBeenCalled();
  } finally {
    vi.restoreAllMocks();
  }
});
