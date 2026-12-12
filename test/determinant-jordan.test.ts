import { expect, it } from 'vitest';
import * as api from '../src/index.js';
import { linearOrbitDeterminants } from './fixtures/linear-orbits.ts';

function catalogs(n: number, sign: 1 | -1) {
  if (sign === 1) {
    const full = api.deligneLusztigCharacter(api.rootdatum('gl', n));
    return {
      catalog: api.specialLinearClassTypes(api.rootdatum('sl', n), { scope: 'all' }),
      full: full.classTypes,
    };
  }
  return {
    catalog: api.specialUnitaryClassTypes(api.rootdatum('su', n), { scope: 'all' }),
    full: [...api.unitaryClassTypes(api.rootdatum('u', n)).classTypes],
  };
}

function bruteForce(
  profile: api.SpecialLinearClassProfile | api.UnitaryClassProfile,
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

for (const { family, sign } of [
  { family: 'SL', sign: 1 },
  { family: 'SU', sign: -1 },
] as const) {
  it(`matches orbit assignments, centralizer determinants and the class equation through ${family}6`, () => {
    const ranks = [1, 2, 3, 4, 5, 6];
    for (const q of [2, 3, 4, 5]) {
      const pools = ranks.map((d) => linearOrbitDeterminants(q, d, sign));
      for (const n of ranks) {
        const { catalog, full } = catalogs(n, sign);
        const profiles = [...catalog.classTypes];
        expect(profiles.map((c) => c.name)).toEqual(full.map((c) => c.name));
        const expected = new Map<string, bigint>();
        let total = 0n;
        for (const [i, info] of profiles.entries()) {
          const { filtered, index } = bruteForce(info.profile, pools, q - sign);
          expect(info.determinantOneMultiplicity.evaluate(q).toBigInt(), info.name).toBe(filtered);
          expect(info.splittingIndex.evaluate(q).toBigInt()).toBe(index);
          expect(info.classMultiplicity.evaluate(q).toBigInt()).toBe(filtered * index);
          expect(info.classExists(q)).toBe(filtered > 0n);
          if (filtered > 0n) {
            expect(info.centralizerOrder.evaluate(q).toBigInt() * BigInt(q - sign)).toBe(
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
        expect(new Map(finite.map((info) => [info.name, info.classMultiplicity]))).toEqual(
          expected,
        );
        expect(finite.reduce((sum, c) => sum + c.classMultiplicity * c.classSize, 0n)).toBe(
          catalog.groupOrder.evaluate(q).toBigInt(),
        );
        expect(catalog.classCount(q)).toBe(total);
      }
    }
  });

  // Compare each divisibility coefficient before choosing any field.
  // The sizes of all labels in a fiber add to the original GL or U class size.
  it(`recovers the symbolic ${family} total and class equation from every Jordan family`, () => {
    let factorial = 1n;
    for (let n = 1; n <= 8; n++) {
      factorial *= BigInt(n);
      const { catalog, full } = catalogs(n, sign);
      const sizes = new Map(full.map((info) => [info.name, info.classSize] as const));
      const total = new Map<number, api.LaurentPolynomial>();
      const mass = new Map<number, api.LaurentPolynomial>();
      const one = new api.LaurentPolynomial([1]);
      const zero = new api.LaurentPolynomial([]);
      function add(
        target: Map<number, api.LaurentPolynomial>,
        count: api.SpecialLinearCount | api.SpecialUnitaryCount,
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
        const size = sizes.get(info.name);
        if (size === undefined) {
          throw new Error('Missing full-group profile ' + info.name);
        }
        add(mass, info.determinantOneMultiplicity, size);
      }
      add(total, catalog.classCountFormula, one.neg());
      expect([...total.values()].every((value) => value.isZero)).toBe(true);
      expect(mass.get(1)?.equals(catalog.groupOrder.mul(factorial))).toBe(true);
      mass.delete(1);
      expect([...mass.values()].every((value) => value.isZero)).toBe(true);
    }
  });
}
