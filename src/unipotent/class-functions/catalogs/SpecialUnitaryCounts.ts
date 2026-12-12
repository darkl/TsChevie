import { q, type LaurentPolynomial } from '../../../algebra/LaurentPolynomial.js';
import { gcd, lcm, safeNumber } from '../../../algebra/Rational.js';
import { RationalLaurentPolynomial } from '../../../algebra/RationalLaurentPolynomial.js';
import { mobius } from './PrimaryCounting.js';
import { unitaryClassCountPolynomial, type UnitaryPrimaryType } from './UnitaryClassCatalog.js';
import {
  determinantCount,
  divisors,
  jordanTotient,
  type DeterminantCount,
  type DeterminantCountTerm,
} from './DeterminantCounts.js';

/** Term in an SU class count, active exactly when order divides q+1. */
export interface SpecialUnitaryCountTerm extends DeterminantCountTerm {}

/** Exact unitary count with divisibility conditions on the norm-one group. */
export interface SpecialUnitaryCount extends DeterminantCount {
  /** Contributions grouped by determinant character orders dividing q+1. */
  readonly terms: readonly SpecialUnitaryCountTerm[];
}

function countFormula(entries: SpecialUnitaryCountTerm[]): SpecialUnitaryCount {
  return determinantCount(-1, entries);
}

/**
 * A Jordan chain of size j contributes j-th powers to the centralizer
 * determinant. For g the gcd of all parts, each qualifying U class
 * splits into r=gcd(g,q+1) SU classes (De Franceschi–Liebeck–O'Brien,
 * arXiv:2401.07557, Proposition 7.1.2(i)). Write r as sum_{d|r} phi(d).
 */
export function splittingIndex(primary: readonly UnitaryPrimaryType[]): SpecialUnitaryCount {
  let g = 0n;
  for (const { partition } of primary) {
    for (const part of partition) {
      g = gcd(g, BigInt(part));
    }
  }
  return countFormula(
    divisors(safeNumber(g)).map((order) => ({
      order,
      polynomial: new RationalLaurentPolynomial(jordanTotient(order, 1)),
    })),
  );
}

/** Multiply by the splitting index. Two divisibility tests intersect at their lcm. */
export function splitMultiplicity(
  filtered: SpecialUnitaryCount,
  index: SpecialUnitaryCount,
): SpecialUnitaryCount {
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
  return countFormula(terms);
}

/** The SU centralizer has order r times the U centralizer order divided by q+1. */
export function splitCentralizerOrder(
  orderInU: LaurentPolynomial,
  index: SpecialUnitaryCount,
): SpecialUnitaryCount {
  const base = orderInU.divExact(q.add(1));
  return countFormula(
    index.terms.map(({ order, polynomial }) => ({
      order,
      polynomial: new RationalLaurentPolynomial(
        base.mul(polynomial.numerator),
        polynomial.denominator,
      ),
    })),
  );
}

/** Each resulting class has size |class in U|/r. Möbius inversion writes 1/r as a divisor sum. */
export function splitClassSize(
  sizeInU: LaurentPolynomial,
  index: SpecialUnitaryCount,
): SpecialUnitaryCount {
  return countFormula(
    index.terms.map(({ order }) => {
      const multiplier = divisors(order).reduce(
        (sum, d) => sum + BigInt(d) * BigInt(mobius(d)),
        0n,
      );
      return { order, polynomial: new RationalLaurentPolynomial(sizeInU.mul(multiplier), order) };
    }),
  );
}

/**
 * The full U generating product separates by Jordan block size. A
 * determinant character of order a retains just sizes divisible by a,
 * since determinants of positive-degree unitary polynomials are uniform.
 * The splitting index adds a second character of order b dividing every
 * size. Scaling those sizes by lcm(a,b)=d leaves the U_(n/d) catalog.
 */
export function specialUnitaryJordanTotal(n: number): SpecialUnitaryCount {
  return countFormula(
    divisors(n).map((order) => ({
      order,
      polynomial: new RationalLaurentPolynomial(
        unitaryClassCountPolynomial(n / order)
          .divExact(q.add(1))
          .mul(jordanTotient(order, 2)),
      ),
    })),
  );
}

/** Fulman–Guralnick, arXiv:1209.3345, Theorem 3.4. Only the quadratic correction survives in the total. */
export function specialUnitaryTotal(n: number): SpecialUnitaryCount {
  const half = Math.floor(n / 2);
  const average = q
    .pow(n + 1)
    .sub(q.pow(n))
    .add(q.sub((-1) ** n).mul((-1) ** (n + 1 + half)))
    .divExact(q.pow(2).add(1));
  const terms = [{ order: 1, polynomial: new RationalLaurentPolynomial(average) }];
  if (n % 2 === 0) {
    terms.push({ order: 2, polynomial: new RationalLaurentPolynomial((-1) ** half) });
  }
  return countFormula(terms);
}
