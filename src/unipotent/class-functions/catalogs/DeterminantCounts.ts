import { ONE, q, ZERO, type LaurentPolynomial } from '../../../algebra/LaurentPolynomial.js';
import { Rational } from '../../../algebra/Rational.js';
import { RationalLaurentPolynomial } from '../../../algebra/RationalLaurentPolynomial.js';
import { finiteField } from '../../FiniteField.js';
import { linearOrbitNumerator, type linearPrimaryPools } from '../GeneralLinearClasses.js';
import { decorationSymmetry, mobius } from './PrimaryCounting.js';

/** One term, active when its order divides q−divisibilitySign in its parent count. */
export interface DeterminantCountTerm {
  /** Divisibility condition on the order of the cyclic determinant group. */
  readonly order: number;
  /** Exact contribution when the divisibility condition holds. */
  readonly polynomial: RationalLaurentPolynomial;
}

/** A sum of exact polynomials with congruence conditions on the field size. */
export interface DeterminantCount {
  /**
   * Term orders divide q−divisibilitySign: +1 for linear groups and −1 for unitary groups.
   * Read with terms[i].order to inspect the congruence condition before choosing q.
   * This is the same sign used by evaluate; the complete count sums all active terms.
   */
  readonly divisibilitySign: 1 | -1;
  /** Nonzero contributions in ascending order. Order one always contributes. */
  readonly terms: readonly DeterminantCountTerm[];
  /**
   * Sum the terms active at the prime power q. The result includes all active congruence corrections.
   * @throws RangeError for an invalid finite field size.
   */
  evaluate(fieldSize: number | bigint): Rational;
}

/** Group character contributions by the orders dividing q−sign at specialization. */
export function determinantCount(sign: 1 | -1, entries: DeterminantCountTerm[]): DeterminantCount {
  const terms = Object.freeze(entries.map((term) => Object.freeze(term)));
  return Object.freeze({
    divisibilitySign: sign,
    terms,
    evaluate(fieldSize: number | bigint): Rational {
      const field = finiteField(fieldSize, 0);
      let sum = new Rational(0);
      for (const { order, polynomial } of terms) {
        if ((field.q - BigInt(sign)) % BigInt(order) === 0n) {
          sum = sum.add(polynomial.evaluate(field.q));
        }
      }
      return sum;
    },
  });
}

export function divisors(n: number): number[] {
  const result: number[] = [];
  for (let d = 1; d <= n; d++) {
    if (n % d === 0) {
      result.push(d);
    }
  }
  return result;
}

// Newton's identities choose r distinct orbits carrying equal powers.
// Store d^k k! e_k to stay in Z[q] and to count ordered assignments.
function equalPowerSum(
  degree: number,
  required: number,
  power: (j: number) => LaurentPolynomial,
): LaurentPolynomial {
  const scaled = [ONE];
  for (let k = 1; k <= required; k++) {
    let sum = ZERO;
    let factor = 1n;
    for (let j = 1; j <= k; j++) {
      sum = sum.add(scaled[k - j].mul(power(j)).mul(factor));
      factor *= -BigInt(degree) * BigInt(k - j);
    }
    scaled.push(sum);
  }
  return scaled[required];
}

// Each mark enters det with the sum of its partition. The j-th power
// sum of a determinant character of order m is computed on the points
// fixed by tau^e, e | d. The length-d determinant repeats the length-e
// one d/e times. Surjectivity kills the sum unless m | j*d/e.
// Inversion gives d times the character sum over exact d-orbits.
function assignmentNumerator(
  sign: 1 | -1,
  degree: number,
  sizes: readonly number[],
  order: number,
): LaurentPolynomial {
  const memo = new Map<string, LaurentPolynomial>();
  const powers = new Map<number, LaurentPolynomial>();

  function power(j: number): LaurentPolynomial {
    const residue = j % order;
    let sum = powers.get(residue);
    if (sum === undefined) {
      sum = linearOrbitNumerator(degree, sign, order, residue);
      powers.set(residue, sum);
    }
    return sum;
  }

  function inject(weights: number[]): LaurentPolynomial {
    weights.sort((a, b) => a - b);
    const key = weights.join(',');
    const previous = memo.get(key);
    if (previous !== undefined) {
      return previous;
    }
    const [first, ...rest] = weights;
    let result: LaurentPolynomial;
    if (first === weights.at(-1)) {
      result = equalPowerSum(degree, weights.length, (j: number) => power(first * j));
    } else {
      // Assign the first mark freely, leaving the rest distinct. Subtract
      // its disjoint collisions by adding the two exponents on one orbit.
      // Merging loses one factor of d in the scaled sum.
      result = power(first).mul(inject(rest));
      for (let i = 0; i < rest.length; ) {
        let end = i + 1;
        while (end < rest.length && rest[end] === rest[i]) {
          end++;
        }
        const merged = rest.slice();
        merged[i] = (first + rest[i]) % order;
        result = result.sub(inject(merged).mul(BigInt(degree) * BigInt(end - i)));
        i = end;
      }
    }
    memo.set(key, result);
    return result;
  }

  return inject(sizes.map((size) => size % order));
}

// Counts generators of the cyclic group (k=1) or ordered pairs
// generating it (k=2), by subtracting proper subgroups.
export function jordanTotient(order: number, k: 1 | 2): bigint {
  return divisors(order).reduce(
    (sum, d) => sum + BigInt(d) ** BigInt(k) * BigInt(mobius(order / d)),
    0n,
  );
}

/**
 * Average weighted choices over the cyclic determinant group. Scaling
 * one period by a scalar fixed by x ↦ x^(sign·q) preserves assignments. The
 * character order must divide the total dimension of each period.
 * Divide out permutations of identical partitions only after enforcing
 * distinct eigenvalue orbits for every entry of the same degree.
 */
export function determinantOneMultiplicity(
  sign: 1 | -1,
  dimension: number,
  pools: ReturnType<typeof linearPrimaryPools>,
): DeterminantCount {
  const terms: DeterminantCountTerm[] = [];
  let denominator = 1n;
  for (const { degree, decorations } of pools) {
    denominator *= BigInt(degree) ** BigInt(decorations.length) * decorationSymmetry(decorations);
  }
  for (const order of divisors(dimension)) {
    let numerator = ONE;
    for (const { degree, sizes } of pools) {
      if ((degree * sizes.reduce((a, b) => a + b, 0)) % order !== 0) {
        numerator = ZERO;
        break;
      }
      numerator = numerator.mul(assignmentNumerator(sign, degree, sizes, order));
    }
    if (!numerator.isZero) {
      const polynomial = new RationalLaurentPolynomial(
        numerator.divExact(q.sub(sign)).mul(jordanTotient(order, 1)),
        denominator,
      );
      terms.push({ order, polynomial });
    }
  }
  return determinantCount(sign, terms);
}
