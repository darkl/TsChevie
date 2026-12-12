import { expect, it, vi } from 'vitest';
import { bigInverse, multiply, toBig, toNumbers, transpose } from '../src/algebra/Matrix.js';
import * as api from '../src/index.js';
import { linearOrbitDeterminants } from './fixtures/linear-orbits.ts';
import * as linear from '../src/unipotent/class-functions/GeneralLinearClasses.js';
import {
  verifySpecialUnitaryCounts,
  verifySpecialUnitaryMarks,
} from './fixtures/verify-special-unitary-class-types.ts';

it('counts determinant-one classes with exact congruence corrections', () =>
  verifySpecialUnitaryCounts(api));

it('imposes a single global determinant relation in the supplied SU lattice', () =>
  verifySpecialUnitaryMarks(api));

// An orbit can be selected once, hence the descending subset update.
function subsets(q: number, degree: number, limit: number): bigint[][] {
  const counts = Array.from({ length: limit + 1 }, () => Array<bigint>(q + 1).fill(0n));
  counts[0][0] = 1n;
  for (const determinant of linearOrbitDeterminants(q, degree, -1)) {
    for (let k = limit; k >= 1; k--) {
      for (let i = 0; i <= q; i++) {
        counts[k][(i + determinant) % (q + 1)] += counts[k - 1][i];
      }
    }
  }
  return counts;
}

it('matches the determinant distribution of actual unitary orbits for every profile through SU6', () => {
  const partitionCounts = [1, 2, 3, 5, 7, 11];
  for (const q of [2, 3, 4, 5]) {
    const choices = partitionCounts.map((_, i) => subsets(q, i + 1, Math.floor(6 / (i + 1))));
    for (const [index, count] of partitionCounts.entries()) {
      const catalog = api.specialUnitaryClassTypes(api.rootdatum('su', index + 1));
      const profiles = [...catalog.classTypes];
      expect(new Set(profiles.map((p) => p.name)).size).toBe(count);
      const present = new Map<string, bigint>();
      let total = 0n;
      for (const info of profiles) {
        let residues = [1n, ...Array<bigint>(q).fill(0n)];
        for (const [k, options] of choices.entries()) {
          const chosen = info.profile.primary.filter((p) => p.degree === k + 1).length;
          const subset = options[chosen];
          residues = residues.map((_, i) =>
            subset.reduce((sum, value, j) => sum + value * residues[(q + 1 + i - j) % (q + 1)], 0n),
          );
        }
        expect(info.classMultiplicity.evaluate(q).toBigInt(), info.name).toBe(residues[0]);
        expect(info.classExists(q)).toBe(residues[0] > 0n);
        expect(info.classSize.mul(info.centralizerOrder).equals(catalog.groupOrder)).toBe(true);
        total += residues[0];
        if (residues[0] > 0n) {
          present.set(info.name, residues[0]);
        }
      }
      expect(catalog.classCount(q)).toBe(total);
      expect(new Map([...catalog.specialize(q)].map((c) => [c.name, c.classMultiplicity]))).toEqual(
        present,
      );
    }
  }
});

it('matches centralizer orders from independent rational torus enumeration', () => {
  for (const n of [1, 2, 3, 4]) {
    const group = api.rootdatum('su', n);
    const catalog = api.specialUnitaryClassTypes(group);
    for (const q of [2, 3]) {
      const finite = api.semisimpleClasses(group, q);
      const orders = finite.classes
        .filter(
          (cl) =>
            finite.geometricClasses[cl.geometricIndex].centralizer.connected.semisimpleRank === 0,
        )
        .map((cl) => cl.rationalClass.centralizerOrder);
      const predicted = [...catalog.specialize(q)].flatMap((family) =>
        Array<bigint>(Number(family.classMultiplicity)).fill(family.centralizerOrder),
      );
      expect(predicted.sort()).toEqual(orders.sort());
    }
  }
});

it('retains the integral relation after transporting and reordering paired roots', () => {
  const G = api.rootdatum('su', 5);
  const change = [
    [1, 2, 0, 0],
    [0, 1, 0, 0],
    [0, 0, 1, 3],
    [0, 0, 0, 1],
  ];
  const inverse = toNumbers(bigInverse(toBig(change)));
  const order = [1, 0, 3, 2];
  const group = new api.RootDatum(
    multiply(
      order.map((i) => G.W.simpleroots[i]),
      change,
    ),
    multiply(
      order.map((i) => G.W.simplecoroots[i]),
      transpose(inverse),
    ),
  );
  const transported = api.spets(group, multiply(multiply(inverse, G.F), change));
  const original = api.specialUnitaryClassTypes(G);
  const catalog = api.specialUnitaryClassTypes(transported);
  expect(catalog.weightFrame).toEqual(multiply(original.weightFrame, change));
  const profile = {
    primary: [
      { degree: 2, partition: [1] },
      { degree: 3, partition: [1] },
    ],
  };
  const input = {
    fieldSize: 3,
    eigenvalues: { x1: new api.Rational(1, 8), x2: new api.Rational(1, 28) },
  };
  const formula = catalog.expression([order.indexOf(1)], profile);
  const standard = original.expression([1], profile);
  expect(formula.torus.parent).toBe(transported);
  expect(formula.coordinateWeights).toEqual(multiply(standard.coordinateWeights, change));
  expect(formula.terms).toEqual(standard.terms);
  const element = catalog.classInfo(profile).representative(input);
  const reference = original.classInfo(profile).representative(input);
  expect(element.toJSON()).toEqual(reference.pullback(inverse).toJSON());
  expect(catalog.weightFrame.map((w) => element.evaluate(w))).toEqual(
    original.weightFrame.map((w) => reference.evaluate(w)),
  );
});

it('checks the SU lattice, Frobenius, exact periods and squarefree spectrum', () => {
  const G = api.rootdatum('su', 4);
  const catalog = api.specialUnitaryClassTypes(G);
  expect(() => api.specialUnitaryClassTypes(api.rootdatum('u', 4))).toThrow(RangeError);
  expect(() => api.specialUnitaryClassTypes(api.spets(G.W))).toThrow(RangeError);
  const projective = api.rootdatum('psu', 4);
  if (!(projective instanceof api.RootDatumCoset)) {
    throw new Error('Expected a coset');
  }
  expect(() => api.specialUnitaryClassTypes(projective)).toThrow(RangeError);
  for (const partition of [[2], [1, 1]]) {
    expect(() => catalog.classInfo({ primary: [{ degree: 2, partition }] })).toThrow(/regular/i);
  }
  const pair = catalog.classInfo({
    primary: [
      { degree: 2, partition: [1] },
      { degree: 2, partition: [1] },
    ],
  });
  expect(() =>
    pair.representative({
      fieldSize: 3,
      eigenvalues: { x1: new api.Rational(1, 8), x2: new api.Rational(5, 8) },
    }),
  ).toThrow(/regularity/);
  for (const part of [
    catalog,
    pair,
    pair.profile,
    pair.parameter.conditions,
    pair.classMultiplicity.terms,
  ]) {
    expect(Object.isFrozen(part)).toBe(true);
  }
  for (const q of [1, 6]) {
    expect(() => pair.classExists(q)).toThrow(RangeError);
    expect(() => catalog.specialize(q)).toThrow(RangeError);
  }
});

it('gets the symbolic SU total without generating profiles', () => {
  const profiles = vi.spyOn(linear, 'linearPrimaryProfiles');
  try {
    const large = api.specialUnitaryClassTypes(api.rootdatum('su', 16));
    const q = new api.LaurentPolynomial([0, 1]);
    expect(
      large.classCountFormula.terms[0].polynomial.numerator
        .mul(q.pow(2).add(1))
        .equals(q.pow(17).sub(q.pow(16)).sub(q).add(1)),
    ).toBe(true);
    expect(large.classCount(3)).toBe(8609345n);
    expect(profiles).not.toHaveBeenCalled();
  } finally {
    vi.restoreAllMocks();
  }
});

it('recovers each determinant character contribution across all SL and SU profiles', () => {
  let factorial = 1n;
  for (let n = 1; n <= 9; n++) {
    factorial *= BigInt(n);
    for (const catalog of [
      api.specialUnitaryClassTypes(api.rootdatum('su', n)),
      api.specialLinearClassTypes(api.rootdatum('sl', n)),
    ]) {
      const totals = new Map<number, api.LaurentPolynomial>();
      const zero = new api.LaurentPolynomial([]);
      for (const info of catalog.classTypes) {
        for (const { order, polynomial: p } of info.classMultiplicity.terms) {
          expect(factorial % p.denominator).toBe(0n);
          totals.set(
            order,
            (totals.get(order) ?? zero).add(p.numerator.mul(factorial / p.denominator)),
          );
        }
      }
      for (const { order, polynomial: p } of catalog.classCountFormula.terms) {
        expect(totals.get(order)?.equals(p.numerator.mul(factorial / p.denominator))).toBe(true);
        totals.delete(order);
      }
      for (const value of totals.values()) {
        expect(value.equals(zero)).toBe(true);
      }
    }
  }
});
