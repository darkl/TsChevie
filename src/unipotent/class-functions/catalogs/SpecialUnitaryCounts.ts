import { ONE, q, ZERO, type LaurentPolynomial } from '../../../algebra/LaurentPolynomial.js';
import { Rational, gcd, lcm, safeNumber } from '../../../algebra/Rational.js';
import { RationalLaurentPolynomial } from '../../../algebra/RationalLaurentPolynomial.js';
import { finiteField } from '../../FiniteField.js';
import { linearOrbitNumerator, type linearPrimaryPools } from '../GeneralLinearClasses.js';
import { decorationSymmetry, mobius } from './PrimaryCounting.js';
import { unitaryClassCountPolynomial, type UnitaryPrimaryType } from './UnitaryClassCatalog.js';

/** One term in a special unitary count, active exactly when order divides q+1. */
export interface SpecialUnitaryCountTerm {
  /** Divisibility condition on the order of the cyclic determinant group. */
  readonly order: number;
  /** Exact contribution when the divisibility condition holds. */
  readonly polynomial: RationalLaurentPolynomial;
}

/** A sum of exact polynomials with congruence conditions on the field size. */
export interface SpecialUnitaryCount {
  /** Nonzero contributions in ascending order. Order one always contributes. */
  readonly terms: readonly SpecialUnitaryCountTerm[];
  /**
   * Sum the terms active at the prime power q. The result includes all active congruence corrections.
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

function divisors(n: number): number[] {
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
      sum = linearOrbitNumerator(degree, -1, order, residue);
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
function jordanTotient(order: number, k: 1 | 2): bigint {
  return divisors(order).reduce(
    (sum, d) => sum + BigInt(d) ** BigInt(k) * BigInt(mobius(order / d)),
    0n,
  );
}

/**
 * Average weighted choices over the cyclic determinant group. Scaling
 * one period by a norm-one scalar preserves all assignments, so the
 * character order must divide the total dimension of each period.
 * Divide out permutations of identical partitions only after enforcing
 * distinct eigenvalue orbits for every entry of the same degree.
 */
export function determinantOneMultiplicity(
  dimension: number,
  pools: ReturnType<typeof linearPrimaryPools>,
): SpecialUnitaryCount {
  const terms: SpecialUnitaryCountTerm[] = [];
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
      numerator = numerator.mul(assignmentNumerator(degree, sizes, order));
    }
    if (!numerator.isZero) {
      const polynomial = new RationalLaurentPolynomial(
        numerator.divExact(q.add(1)).mul(jordanTotient(order, 1)),
        denominator,
      );
      terms.push({ order, polynomial });
    }
  }
  return countFormula(terms);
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
