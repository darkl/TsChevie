import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import { unitaryOrbitDeterminants } from './fixtures/unitary-orbits.ts';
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

function bruteForce(
  profile: api.UnitaryClassProfile,
  pools: readonly (readonly number[])[],
  N: number,
) {
  // Equal partitions on a period use ascending indices. A different
  // partition may choose any still-unused orbit, including a smaller index.
  const chosen: number[] = [];
  const { primary } = profile;

  function assign(i: number, sum: number): bigint {
    if (i === primary.length) {
      return BigInt(sum % N === 0);
    }
    const { degree, partition } = primary[i];
    const size = partition.reduce((a, b) => a + b, 0);
    let count = 0n;
    for (const [index, det] of pools[degree - 1].entries()) {
      if (
        chosen.some(
          (prior, j) =>
            primary[j].degree === degree &&
            (prior === index ||
              (primary[j].partition.join() === partition.join() && prior > index)),
        )
      ) {
        continue;
      }
      chosen.push(index);
      count += assign(i + 1, sum + size * det);
      chosen.pop();
    }
    return count;
  }

  // A Jordan chain of length m contributes the m-th powers. Generate
  // the determinant image as a subgroup rather than using the index formula.
  let image = new Set([0]);
  for (const { partition } of primary) {
    for (const part of partition) {
      image = new Set(
        [...image].flatMap((start) => Array.from({ length: N }, (_, i) => (start + i * part) % N)),
      );
    }
  }
  return { filtered: assign(0, 0), index: BigInt(N / image.size) };
}

it('matches actual orbit assignments, centralizer determinants and the class equation through SU6', () => {
  const ranks = [1, 2, 3, 4, 5, 6];
  for (const q of [2, 3, 4, 5]) {
    const pools = ranks.map((d) => unitaryOrbitDeterminants(q, d));
    for (const n of ranks) {
      const catalog = api.specialUnitaryClassTypes(api.rootdatum('su', n), { scope: 'all' });
      const unitary = api.unitaryClassTypes(api.rootdatum('u', n));
      const full = [...unitary.classTypes];
      const profiles = [...catalog.classTypes];
      expect(profiles.map((c) => c.name)).toEqual(full.map((c) => c.name));
      const expected = new Map<string, bigint>();
      let total = 0n;
      for (const [i, info] of profiles.entries()) {
        const { filtered, index } = bruteForce(info.profile, pools, q + 1);
        expect(info.determinantOneMultiplicity.evaluate(q).toBigInt(), info.name).toBe(filtered);
        expect(info.splittingIndex.evaluate(q).toBigInt()).toBe(index);
        expect(info.classMultiplicity.evaluate(q).toBigInt()).toBe(filtered * index);
        expect(info.classExists(q)).toBe(filtered > 0n);
        if (filtered > 0n) {
          expect(info.centralizerOrder.evaluate(q).toBigInt() * BigInt(q + 1)).toBe(
            full[i].centralizerOrder.evaluate(q).toBigInt() * index,
          );
          expect(info.classSize.evaluate(q).toBigInt() * index).toBe(
            full[i].classSize.evaluate(q).toBigInt(),
          );
          expected.set(info.name, filtered * index);
          total += filtered * index;
        }
      }
      const finite = [...catalog.specialize(q)];
      expect(new Map(finite.map((info) => [info.name, info.classMultiplicity]))).toEqual(expected);
      expect(finite.reduce((sum, c) => sum + c.classMultiplicity * c.classSize, 0n)).toBe(
        catalog.groupOrder.evaluate(q).toBigInt(),
      );
      expect(catalog.classCount(q)).toBe(total);
    }
  }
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

// Compare each divisibility coefficient before choosing any field.
// The sizes of all labels in a fiber add to the original U class size.
it('recovers the symbolic total and class equation from the individual Jordan families', () => {
  let factorial = 1n;
  for (let n = 1; n <= 8; n++) {
    factorial *= BigInt(n);
    const catalog = api.specialUnitaryClassTypes(api.rootdatum('su', n), { scope: 'all' });
    const full = api.unitaryClassTypes(api.rootdatum('u', n));
    const total = new Map<number, api.LaurentPolynomial>();
    const mass = new Map<number, api.LaurentPolynomial>();
    const one = new api.LaurentPolynomial([1]);
    const zero = new api.LaurentPolynomial([]);
    function add(
      target: Map<number, api.LaurentPolynomial>,
      count: api.SpecialUnitaryCount,
      weight: api.LaurentPolynomial,
    ) {
      for (const { order, polynomial } of count.terms) {
        expect(factorial % polynomial.denominator).toBe(0n);
        const contribution = polynomial.numerator
          .mul(weight)
          .mul(factorial / polynomial.denominator);
        target.set(order, (target.get(order) ?? zero).add(contribution));
      }
    }
    for (const info of catalog.classTypes) {
      add(total, info.classMultiplicity, one);
      add(mass, info.determinantOneMultiplicity, full.classInfo(info.profile).classSize);
    }
    add(total, catalog.classCountFormula, one.neg());
    expect([...total.values()].every((value) => value.isZero)).toBe(true);
    expect(mass.get(1)?.equals(catalog.groupOrder.mul(factorial))).toBe(true);
    mass.delete(1);
    expect([...mass.values()].every((value) => value.isZero)).toBe(true);
  }
});
