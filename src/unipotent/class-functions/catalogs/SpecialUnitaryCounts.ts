import { ONE, q, ZERO, type LaurentPolynomial } from '../../../algebra/LaurentPolynomial.js';
import { Rational } from '../../../algebra/Rational.js';
import { RationalLaurentPolynomial } from '../../../algebra/RationalLaurentPolynomial.js';
import { finiteField } from '../../FiniteField.js';
import { factorial } from '../../classical/characters/SymmetricCharacters.js';
import { linearOrbitNumerator } from '../GeneralLinearClasses.js';
import { mobius } from './PrimaryCounting.js';
import type { UnitaryClassExistenceCondition } from './UnitaryClassCatalog.js';

/** One contribution to a determinant-one count, active exactly when order divides q+1. */
export interface SpecialUnitaryCountTerm {
  /** Order of a character of the cyclic determinant group. */
  readonly order: number;
  /** Combined contribution of all characters of this order, including the averaging factor. */
  readonly polynomial: RationalLaurentPolynomial;
}

/** A sum of exact polynomials with congruence conditions on the field size. */
export interface SpecialUnitaryCount {
  /** Nonzero contributions in ascending order. Order one always contributes. */
  readonly terms: readonly SpecialUnitaryCountTerm[];
  /**
   * Sum the terms active at the prime power q. The result is a nonnegative integer.
   * @throws RangeError for an invalid finite field size.
   */
  evaluate(fieldSize: number | bigint): Rational;
}

function countFormula(entries: SpecialUnitaryCountTerm[]): SpecialUnitaryCount {
  const terms = Object.freeze(entries.map((term) => Object.freeze(term)));
  return Object.freeze({
    terms,
    evaluate(fieldSize: number | bigint): Rational {
      const field = finiteField(fieldSize, 0);
      let sum = new Rational(0);
      for (const { order, polynomial } of terms) {
        if ((field.q + 1n) % BigInt(order) === 0n) {
          sum = sum.add(polynomial.evaluate(field.q));
        }
      }
      return sum;
    },
  });
}

// For a character of order m, let p_j sum chi(det(orbit))^j over
// exact d-orbits. On the points fixed by tau^e (e | d), the determinant
// of a length-d list is the (d/e)-th power of the surjective determinant
// to the norm-one group. Thus only m | j*d/e survives the character sum.
// Möbius inversion gives d*p_j. Newton's identities then choose distinct
// orbits without replacement. Store d^k k! e_k to stay in Z[q].
function subsetNumerator(degree: number, required: number, order: number): LaurentPolynomial {
  const scaled = [ONE];
  const powers = [ZERO];
  for (let k = 1; k <= required; k++) {
    powers.push(linearOrbitNumerator(degree, -1, order, k));
    let sum = ZERO;
    let factor = 1n;
    for (let j = 1; j <= k; j++) {
      sum = sum.add(scaled[k - j].mul(powers[j]).mul(factor));
      factor *= -BigInt(degree) * BigInt(k - j);
    }
    scaled.push(sum);
  }
  return scaled[required];
}

function totient(order: number): bigint {
  let result = 0n;
  for (let d = 1; d <= order; d++) {
    if (order % d === 0) {
      result += BigInt(d) * BigInt(mobius(order / d));
    }
  }
  return result;
}

/**
 * Project the product of orbit choices to determinant one by averaging
 * characters of the norm-one group. Scaling every orbit of one period
 * by a common norm-one scalar permutes the choices, so the character
 * order must divide every occupied dimension d*r, hence also n.
 */
export function specialUnitaryMultiplicity(
  dimension: number,
  pools: readonly UnitaryClassExistenceCondition[],
): SpecialUnitaryCount {
  const terms: SpecialUnitaryCountTerm[] = [];
  let denominator = 1n;
  for (const { degree, required } of pools) {
    denominator *= BigInt(degree) ** BigInt(required) * factorial(required);
  }
  for (let order = 1; order <= dimension; order++) {
    if (
      dimension % order !== 0 ||
      pools.some(({ degree, required }) => (degree * required) % order !== 0)
    ) {
      continue;
    }

    let numerator = ONE;
    for (const { degree, required } of pools) {
      numerator = numerator.mul(subsetNumerator(degree, required, order));
    }
    if (!numerator.isZero) {
      const polynomial = new RationalLaurentPolynomial(
        numerator.divExact(q.add(1)).mul(totient(order)),
        denominator,
      );
      terms.push({ order, polynomial });
    }
  }
  return countFormula(terms);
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
