import { q, type LaurentPolynomial } from '../../../algebra/LaurentPolynomial.js';
import { gcd, lcm, safeNumber } from '../../../algebra/Rational.js';
import { RationalLaurentPolynomial } from '../../../algebra/RationalLaurentPolynomial.js';
import type { GeneralLinearClassType } from '../DeligneLusztigTypes.js';
import { linearClassCounts } from '../GeneralLinearClasses.js';
import {
  determinantCount,
  divisors,
  jordanTotient,
  type DeterminantCount,
} from './DeterminantCounts.js';
import { mobius } from './PrimaryCounting.js';

/**
 * Each Jordan chain of size j contributes j-th powers under determinant.
 * For g the gcd of the individual parts, the index r = gcd(g,q−sign)
 * counts the classes in a determinant-one fiber. The orbit degrees
 * contribute no factors to g, since the field norms are surjective.
 * See De Franceschi–Liebeck–O'Brien, arXiv:2401.07557, Theorem 2.3.1
 * and Proposition 7.1.2(i). Expand r as the sum of φ(d) over d dividing r.
 */
export function splittingIndex(sign: 1 | -1, primary: GeneralLinearClassType): DeterminantCount {
  let g = 0n;
  for (const { partition } of primary) {
    for (const part of partition) {
      g = gcd(g, BigInt(part));
    }
  }
  return determinantCount(
    sign,
    divisors(safeNumber(g)).map((order) => ({
      order,
      polynomial: new RationalLaurentPolynomial(jordanTotient(order, 1)),
    })),
  );
}

/** Multiply by the splitting index. Two divisibility tests intersect at their lcm. */
export function splitMultiplicity(
  sign: 1 | -1,
  filtered: DeterminantCount,
  index: DeterminantCount,
): DeterminantCount {
  const sums = new Map<number, RationalLaurentPolynomial>();
  for (const { order: a, polynomial: p } of filtered.terms) {
    for (const { order: b, polynomial: weight } of index.terms) {
      const order = safeNumber(lcm(BigInt(a), BigInt(b)));
      const old = sums.get(order) ?? new RationalLaurentPolynomial(0);
      const denominator = p.denominator * weight.denominator;
      const numerator = old.numerator
        .mul(denominator)
        .add(p.numerator.mul(weight.numerator).mul(old.denominator));
      sums.set(order, new RationalLaurentPolynomial(numerator, old.denominator * denominator));
    }
  }
  const terms = [...sums]
    .filter(([, p]) => !p.isZero)
    .sort(([a], [b]) => a - b)
    .map(([order, polynomial]) => ({ order, polynomial }));
  return determinantCount(sign, terms);
}

/** The ambient centralizer divided by q−sign needs the same index correction r. */
export function splitCentralizerOrder(
  sign: 1 | -1,
  base: LaurentPolynomial,
  index: DeterminantCount,
): DeterminantCount {
  return determinantCount(
    sign,
    index.terms.map(({ order, polynomial }) => ({
      order,
      polynomial: new RationalLaurentPolynomial(
        base.mul(polynomial.numerator),
        polynomial.denominator,
      ),
    })),
  );
}

/** Each resulting class has size |ambient class|/r. Möbius inversion writes 1/r as a divisor sum. */
export function splitClassSize(
  sign: 1 | -1,
  ambientSize: LaurentPolynomial,
  index: DeterminantCount,
): DeterminantCount {
  return determinantCount(
    sign,
    index.terms.map(({ order }) => {
      const multiplier = divisors(order).reduce(
        (sum, d) => sum + BigInt(d) * BigInt(mobius(d)),
        0n,
      );
      return {
        order,
        polynomial: new RationalLaurentPolynomial(ambientSize.mul(multiplier), order),
      };
    }),
  );
}

/**
 * Macdonald's formula for SL and SU (Fulman–Guralnick, arXiv:0902.2238, §3).
 * A determinant character of order a retains just Jordan sizes divisible
 * by a. Splitting adds a second character whose order b also divides all
 * sizes. Scaling by lcm(a,b)=d leaves the ambient classes in dimension n/d.
 * The number of pairs generating a subgroup of order d is J₂(d).
 */
export function determinantJordanTotal(n: number, sign: 1 | -1): DeterminantCount {
  const ambient = linearClassCounts(n, sign);
  return determinantCount(
    sign,
    divisors(n).map((order) => ({
      order,
      polynomial: new RationalLaurentPolynomial(
        ambient[n / order].divExact(q.sub(sign)).mul(jordanTotient(order, 2)),
      ),
    })),
  );
}
