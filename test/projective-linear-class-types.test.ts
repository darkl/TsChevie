import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import * as linear from '../src/unipotent/class-functions/GeneralLinearClasses.js';
import { bigInverse, multiply, toBig, toNumbers, transpose } from '../src/algebra/Matrix.js';
import { projectivePolynomialCounts } from './fixtures/projective-polynomials.ts';
import {
  verifyProjectiveLinearCounts,
  verifyProjectiveLinearStabilizers,
} from './fixtures/verify-projective-linear-class-types.ts';

it('retains exact scalar congruence counts and the two PGL2(3) involution sizes', () =>
  verifyProjectiveLinearCounts(api));
it('retains disconnected geometric components and distinct rational lift classes', () =>
  verifyProjectiveLinearStabilizers(api));

it('counts every primary profile and rational scalar stabilizer by independent polynomial orbits', () => {
  for (const q of [2, 3, 4, 5, 7]) {
    let maximum = 6;
    if (q === 7) {
      maximum = 4;
    }
    for (let n = 1; n <= maximum; n++) {
      const expected = projectivePolynomialCounts(n, q);
      const catalog = api.projectiveLinearClassTypes(api.rootdatum('pgl', n));
      const actual = new Map<string, bigint>();
      for (const family of catalog.classTypes) {
        const key =
          family.profile.primary.map((p) => p.degree).join(',') + '/' + family.profile.scalarOrder;
        const count = family.classMultiplicity.evaluate(q).toBigInt();
        expect(count, 'PGL' + n + '(' + q + ') ' + key).toBe(expected.get(key) ?? 0n);
        expect(family.classExists(q)).toBe(expected.has(key));
        if (count > 0n) {
          expect(
            family.centralizerOrder
              .evaluate(q)
              .mul(family.classSize.evaluate(q))
              .equals(catalog.groupOrder.evaluate(q)),
          ).toBe(true);
        }
      }
      for (const family of catalog.specialize(q)) {
        const key =
          family.profile.primary.map((p) => p.degree).join(',') + '/' + family.profile.scalarOrder;
        actual.set(key, family.classMultiplicity);
      }
      expect(actual).toEqual(expected);
      expect(catalog.classCount(q)).toBe([...expected.values()].reduce((sum, c) => sum + c, 0n));
    }
  }
});

it('computes the total without traversing the catalog and keeps profile data lazy', () => {
  const profiles = vi.spyOn(linear, 'linearPrimaryProfiles');
  const info = vi.spyOn(linear, 'generalLinearClassTypes');
  try {
    const catalog = api.projectiveLinearClassTypes(api.rootdatum('pgl', 12));
    expect(catalog.classCount(2)).toBe(1365n);
    expect(profiles).not.toHaveBeenCalled();
    expect(info).not.toHaveBeenCalled();
    const first = catalog.classTypes[Symbol.iterator]().next();
    expect(first.done).toBe(false);
  } finally {
    vi.restoreAllMocks();
  }
});

it('keeps the projective spectrum and transporter in a reordered integral frame', () => {
  const G = api.rootdatum('pgl', 4);
  const change = [
    [1, 2, 0],
    [0, 1, 0],
    [0, 1, 1],
  ];
  const inverse = toNumbers(bigInverse(toBig(change)));
  const order = [1, 0, 2];
  const moved = new api.RootDatum(
    multiply(
      order.map((i) => G.simpleroots[i]),
      change,
    ),
    multiply(
      order.map((i) => G.simplecoroots[i]),
      transpose(inverse),
    ),
  );
  const coset = api.spets(moved);
  const catalog = api.projectiveLinearClassTypes(coset);
  const original = api.projectiveLinearClassTypes(G);
  expect(catalog.group).toBe(moved);
  expect(catalog.coset).toBe(coset);
  expect(catalog.weightFrame).toEqual(multiply(original.weightFrame, change));
  const profile = { primary: [{ degree: 4, partition: [1] }], scalarOrder: 1 };
  const at = { fieldSize: 3, eigenvalues: { x1: new api.Rational(1, 80) } };
  const point = original.classInfo(profile).rationalRepresentative(at);
  const transported = catalog.classInfo(profile).rationalRepresentative(at);
  expect(transported.element.toJSON()).toEqual(point.element.pullback(inverse).toJSON());
  expect(transported.frobeniusWord).toEqual(point.frobeniusWord.map((i) => order.indexOf(i)));
  expect(transported.rationalKey).toBe(point.rationalKey);
});

it('validates the projective lattice, regularity, scalar order, fields and marked stabilizer', () => {
  for (const G of [
    api.rootdatum('sl', 3),
    api.rootdatum('gl', 3),
    api.rootdatum('slmod', 4, 2),
    api.rootdatum('su', 3),
    api.rootdatum('psp', 6),
  ]) {
    expect(() => api.projectiveLinearClassTypes(G)).toThrow(/PGL/);
  }
  const catalog = api.projectiveLinearClassTypes(api.rootdatum('pgl', 3));
  for (const scalarOrder of [0, 2, 1.5]) {
    expect(() =>
      catalog.classInfo({ primary: [{ degree: 3, partition: [1] }], scalarOrder }),
    ).toThrow(/scalar/);
  }
  expect(() =>
    catalog.classInfo({ primary: [{ degree: 1, partition: [3] }], scalarOrder: 1 }),
  ).toThrow(/regular/);
  expect(() => catalog.classCount(6)).toThrow(/prime power/);
  expect(() => catalog.specialize(1)).toThrow(/prime power/);
  const info = catalog.classInfo({ primary: [{ degree: 3, partition: [1] }], scalarOrder: 1 });
  expect(() =>
    info.representative({ fieldSize: 4, eigenvalues: { x1: new api.Rational(1, 9) } }),
  ).toThrow(/scalar/);
  for (const value of [
    catalog,
    info,
    info.profile,
    info.parameter,
    info.conditions,
    info.parameter.conditions,
    info.classMultiplicity.terms,
  ]) {
    expect(Object.isFrozen(value)).toBe(true);
  }
});
