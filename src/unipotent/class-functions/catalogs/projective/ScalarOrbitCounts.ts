// Original scalar-cycle counting from fixed-point inversion and Burnside's lemma.
// The squarefree GL total is Fulman–Guralnick, arXiv:1209.3345, Theorem 2.2.
import { ZERO, q, type LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
import { gcd } from '../../../../algebra/Rational.js';
import { RationalLaurentPolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import type { GeneralLinearClassType } from '../../DeligneLusztigTypes.js';
import { primaryBlockSize } from '../PrimaryProfiles.js';
import { factorial } from '../../../classical/characters/SymmetricCharacters.js';
import {
  linearClassCounts,
  linearOrbitCount,
  linearPrimaryPools,
} from '../../GeneralLinearClasses.js';
import {
  determinantCount,
  divisors,
  jordanTotient,
  type DeterminantCountTerm,
} from '../DeterminantCounts.js';
import { mobius, primaryMultiplicity } from '../PrimaryCounting.js';
import type { ProjectiveLinearCount } from './ProjectiveLinearTypes.js';

type Polynomial = RationalLaurentPolynomial;
export type ScalarProfileCount = (primary: GeneralLinearClassType, order: number) => Polynomial;

function add(a: Polynomial, b: Polynomial): Polynomial {
  return new RationalLaurentPolynomial(
    a.numerator.mul(b.denominator).add(b.numerator.mul(a.denominator)),
    a.denominator * b.denominator,
  );
}

function multiply(a: Polynomial, b: Polynomial): Polynomial {
  return new RationalLaurentPolynomial(a.numerator.mul(b.numerator), a.denominator * b.denominator);
}

/**
 * Degree-d orbits under x -> x^(sign*q), fixed by scalar order r | q-sign.
 * The e-th fixed cyclic group has order q^e-sign^e. The equation
 * x^((sign*q)^j)=a*x has q^g-sign^g solutions precisely when r | e/g,
 * g=gcd(j,e): reduce the cyclic image index modulo r using sign*q=1.
 * Mobius inversion excludes shorter orbits before division by degree.
 */
function fixedIrreducibles(degree: number, order: number, sign: 1 | -1): Polynomial {
  if (order === 1) {
    return linearOrbitCount(degree, sign);
  }
  let numerator = ZERO;
  for (let j = 0; j < degree; j++) {
    for (const e of divisors(degree)) {
      const common = Number(gcd(BigInt(j), BigInt(e)));
      if ((e / common) % order === 0) {
        numerator = numerator.add(
          q
            .pow(common)
            .sub(sign ** common)
            .mul(mobius(degree / e)),
        );
      }
    }
  }
  return new RationalLaurentPolynomial(numerator, degree);
}

interface Selection {
  readonly counts: readonly number[];
  readonly value: Polynomial;
}

/** One scalar cycle carries a single partition decoration on all its irreducibles. */
export function* cycleSelections(
  required: readonly number[],
  length: number,
  count: Polynomial,
): Generator<Selection, void, undefined> {
  const falling = [new RationalLaurentPolynomial(1)];
  const maximum = required.reduce((sum, m) => sum + Math.floor(m / length), 0);
  for (let k = 0; k < maximum; k++) {
    falling.push(
      multiply(
        falling[k],
        new RationalLaurentPolynomial(
          count.numerator.sub(BigInt(k) * count.denominator),
          count.denominator,
        ),
      ),
    );
  }
  function* visit(
    index: number,
    counts: readonly number[],
    chosen: number,
    denominator: bigint,
  ): Generator<Selection, void, undefined> {
    if (index === required.length) {
      const value = falling[chosen];
      yield {
        counts,
        value: new RationalLaurentPolynomial(value.numerator, value.denominator * denominator),
      };
      return;
    }
    for (let k = 0; length * k <= required[index]; k++) {
      yield* visit(index + 1, [...counts, length * k], chosen + k, denominator * factorial(k));
    }
  }
  yield* visit(0, [], 0, 1n);
}

/**
 * Extract the coefficient of the required partition colors from
 * product_l (1+sum_color u_color^l)^c_l. Different partitions compete
 * for the same distinct irreducible cycles, so colors are allocated jointly.
 */
export function invariantSubsets(
  cycles: readonly (readonly [length: number, count: Polynomial])[],
  required: readonly number[],
): Polynomial {
  const zero = required.map(() => 0);
  let values = new Map<string, Selection>([
    [zero.join(','), { counts: zero, value: new RationalLaurentPolynomial(1) }],
  ]);
  for (const [length, count] of cycles) {
    const next = new Map<string, Selection>();
    const selections = [...cycleSelections(required, length, count)];
    for (const old of values.values()) {
      for (const selection of selections) {
        const counts = old.counts.map((m, i) => m + selection.counts[i]);
        if (counts.some((m, i) => m > required[i])) {
          continue;
        }
        const key = counts.join(',');
        let value = multiply(old.value, selection.value);
        const previous = next.get(key);
        if (previous !== undefined) {
          value = add(previous.value, value);
        }
        next.set(key, { counts, value });
      }
    }
    values = next;
  }
  return values.get(required.join(','))?.value ?? new RationalLaurentPolynomial(0);
}

/** Share scalar-action cycles and invariant subsets across the lazy profiles of one catalog. */
export function scalarFixedProfileCounter(sign: 1 | -1 = 1): ScalarProfileCount {
  const irreducibles = new Map<string, Polynomial>();
  const subsets = new Map<string, Polynomial>();
  const profiles = new Map<string, Polynomial>();
  const fixed = (degree: number, order: number): Polynomial => {
    const key = degree + '/' + order;
    let value = irreducibles.get(key);
    if (value === undefined) {
      value = fixedIrreducibles(degree, order, sign);
      irreducibles.set(key, value);
    }
    return value;
  };
  function subset(degree: number, decorations: readonly string[], order: number): Polynomial {
    const colors = new Map<string, number>();
    for (const decoration of decorations) {
      colors.set(decoration, (colors.get(decoration) ?? 0) + 1);
    }
    const required = [...colors.values()];
    const key = degree + '/' + required.join(',') + '/' + order;
    const previous = subsets.get(key);
    if (previous !== undefined) {
      return previous;
    }
    const cycles: (readonly [number, Polynomial])[] = [];
    for (const length of divisors(order)) {
      if (required.every((m) => length > m)) {
        continue;
      }
      let sum = new RationalLaurentPolynomial(0);
      for (const k of divisors(length)) {
        const value = fixed(degree, order / k);
        sum = add(
          sum,
          new RationalLaurentPolynomial(value.numerator.mul(mobius(length / k)), value.denominator),
        );
      }
      cycles.push([
        length,
        new RationalLaurentPolynomial(sum.numerator, sum.denominator * BigInt(length)),
      ]);
    }
    const value = invariantSubsets(cycles, required);
    subsets.set(key, value);
    return value;
  }
  return (primary: GeneralLinearClassType, order: number): Polynomial => {
    const key =
      primary.map((p) => p.degree + '[' + p.partition.join(',') + ']').join('|') + '/' + order;
    const previous = profiles.get(key);
    if (previous !== undefined) {
      return previous;
    }
    let value = new RationalLaurentPolynomial(1);
    const pools = linearPrimaryPools(primary, (d) => linearOrbitCount(d, sign));
    if (order === 1) {
      value = primaryMultiplicity(pools);
    } else {
      for (const { degree, decorations } of pools) {
        value = multiply(value, subset(degree, decorations, order));
      }
    }
    profiles.set(key, value);
    return value;
  };
}

/**
 * Invert the scalar subgroup lattice to retain exact stabilizer order d.
 * Divide the lift count by orbit size (q-sign)/d. The term with order de
 * contributes only when de divides q-sign, including in defining characteristic.
 */
export function projectiveClassMultiplicity(
  primary: GeneralLinearClassType,
  scalarOrder: number,
  fixed: ScalarProfileCount,
  sign: 1 | -1 = 1,
): ProjectiveLinearCount {
  const n = primary.reduce((sum, p) => sum + p.degree * primaryBlockSize(p), 0);
  const terms: DeterminantCountTerm[] = [];
  for (const e of divisors(n / scalarOrder)) {
    const coefficient = scalarOrder * mobius(e);
    if (coefficient === 0) {
      continue;
    }
    const value = fixed(primary, scalarOrder * e);
    if (!value.isZero) {
      terms.push({
        order: scalarOrder * e,
        polynomial: new RationalLaurentPolynomial(
          value.numerator.divExact(q.sub(sign)).mul(coefficient),
          value.denominator,
        ),
      });
    }
  }
  return determinantCount(sign, terms);
}

/**
 * Burnside's total for squarefree GL or unitary lift polynomials.
 * Scalar order r fixes g(x^r). The quotients S_m(q)/(q-sign) are
 * Fulman–Guralnick, arXiv:1209.3345, Theorems 2.2 and 3.2.
 */
export function projectiveRegularTotal(n: number, sign: 1 | -1 = 1): ProjectiveLinearCount {
  const terms = divisors(n).map((order): DeterminantCountTerm => {
    const degree = n / order;
    let quotient: LaurentPolynomial;
    if (sign === 1) {
      quotient = q
        .pow(degree)
        .sub((-1) ** degree)
        .divExact(q.add(1));
    } else {
      const parity = (degree + 1 + Math.floor(degree / 2)) % 2;
      let correction = q.sub((-1) ** degree);
      if (parity !== 0) {
        correction = correction.neg();
      }
      quotient = q
        .pow(degree + 1)
        .sub(q.pow(degree))
        .add(correction)
        .divExact(q.pow(2).add(1));
    }
    return {
      order,
      polynomial: new RationalLaurentPolynomial(quotient.mul(jordanTotient(order, 1))),
    };
  });
  return determinantCount(sign, terms);
}

/**
 * Each Jordan size has an independent polynomial factor. Scalar order r
 * replaces its variable by u^r, so the fixed count is the GL or U
 * class count in dimension n/r (according to sign). Burnside then takes
 * the common rational scalar quotient of order q-sign.
 */
export function projectiveJordanTotal(n: number, sign: 1 | -1 = 1): ProjectiveLinearCount {
  const counts = linearClassCounts(n, sign);
  return determinantCount(
    sign,
    divisors(n).map(
      (order): DeterminantCountTerm => ({
        order,
        polynomial: new RationalLaurentPolynomial(
          counts[n / order].divExact(q.sub(sign)).mul(jordanTotient(order, 1)),
        ),
      }),
    ),
  );
}
