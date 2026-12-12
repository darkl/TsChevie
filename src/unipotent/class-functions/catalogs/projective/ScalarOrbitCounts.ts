// Original scalar-cycle counting from fixed-point inversion and Burnside's lemma.
// The squarefree GL total is Fulman–Guralnick, arXiv:1209.3345, Theorem 2.2.
import { ONE, ZERO, q, type LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
import { gcd } from '../../../../algebra/Rational.js';
import { RationalLaurentPolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import type { GeneralLinearClassType } from '../../DeligneLusztigTypes.js';
import { linearOrbitCount, linearPrimaryPools } from '../../GeneralLinearClasses.js';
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
 * Degree-d irreducibles fixed by a scalar of order r | q−1.
 * Such an orbit has one j with x^(q^j)=a*x. In the e-th subfield
 * this equation has q^g−1 solutions precisely when r | e/g,
 * g=gcd(j,e). Mobius inversion excludes all proper subfields.
 */
function fixedIrreducibles(degree: number, order: number): Polynomial {
  if (order === 1) {
    return linearOrbitCount(degree, 1);
  }
  let numerator = ZERO;
  for (let j = 0; j < degree; j++) {
    for (const e of divisors(degree)) {
      const common = Number(gcd(BigInt(j), BigInt(e)));
      if ((e / common) % order === 0) {
        numerator = numerator.add(
          q
            .pow(common)
            .sub(1)
            .mul(mobius(degree / e)),
        );
      }
    }
  }
  return new RationalLaurentPolynomial(numerator, degree);
}

/** Coefficients of product_l (1+u^l)^c_l, with binomials computed exactly in Q[q]. */
function invariantSubsets(
  cycles: readonly (readonly [length: number, count: Polynomial])[],
  required: number,
): Polynomial {
  let values = Array.from({ length: required + 1 }, () => new RationalLaurentPolynomial(0));
  values[0] = new RationalLaurentPolynomial(1);
  for (const [length, count] of cycles) {
    const next = Array.from({ length: required + 1 }, () => new RationalLaurentPolynomial(0));
    let choose = new RationalLaurentPolynomial(1);
    for (let k = 0; length * k <= required; k++) {
      for (let m = 0; m + length * k <= required; m++) {
        next[m + length * k] = add(next[m + length * k], multiply(values[m], choose));
      }
      choose = new RationalLaurentPolynomial(
        choose.numerator.mul(count.numerator.sub(BigInt(k) * count.denominator)),
        choose.denominator * count.denominator * BigInt(k + 1),
      );
    }
    values = next;
  }
  return values[required];
}

/** Share scalar-action cycles and invariant subsets across the lazy profiles of one catalog. */
export function scalarFixedProfileCounter(): ScalarProfileCount {
  const irreducibles = new Map<string, Polynomial>();
  const subsets = new Map<string, Polynomial>();
  const profiles = new Map<string, Polynomial>();
  const fixed = (degree: number, order: number): Polynomial => {
    const key = degree + '/' + order;
    let value = irreducibles.get(key);
    if (value === undefined) {
      value = fixedIrreducibles(degree, order);
      irreducibles.set(key, value);
    }
    return value;
  };
  function subset(degree: number, required: number, order: number): Polynomial {
    const key = degree + '/' + required + '/' + order;
    const previous = subsets.get(key);
    if (previous !== undefined) {
      return previous;
    }
    const cycles: (readonly [number, Polynomial])[] = [];
    for (const length of divisors(order)) {
      if (length > required) {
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
    const key = primary.map((p) => p.degree).join(',') + '/' + order;
    const previous = profiles.get(key);
    if (previous !== undefined) {
      return previous;
    }
    let value = new RationalLaurentPolynomial(1);
    const pools = linearPrimaryPools(primary, (d) => linearOrbitCount(d, 1));
    if (order === 1) {
      value = primaryMultiplicity(pools);
    } else {
      for (const { degree, decorations } of pools) {
        value = multiply(value, subset(degree, decorations.length, order));
      }
    }
    profiles.set(key, value);
    return value;
  };
}

/**
 * Invert the scalar subgroup lattice to retain exact stabilizer order d.
 * Divide the GL count by orbit size (q−1)/d. The term with order de
 * contributes only when de divides q−1, including in defining characteristic.
 */
export function projectiveClassMultiplicity(
  primary: GeneralLinearClassType,
  scalarOrder: number,
  fixed: ScalarProfileCount,
): ProjectiveLinearCount {
  const n = primary.reduce((sum, p) => sum + p.degree, 0);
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
          value.numerator.divExact(q.sub(1)).mul(coefficient),
          value.denominator,
        ),
      });
    }
  }
  return determinantCount(1, terms);
}

/** Burnside's total: a scalar of order r fixes the squarefree polynomials g(x^r). */
export function projectiveRegularTotal(n: number): ProjectiveLinearCount {
  const terms = divisors(n).map((order): DeterminantCountTerm => {
    const degree = n / order;
    const quotient: LaurentPolynomial = q
      .pow(degree)
      .sub((-1) ** degree)
      .divExact(q.add(1));
    return {
      order,
      polynomial: new RationalLaurentPolynomial(quotient.mul(jordanTotient(order, 1))),
    };
  });
  return determinantCount(1, terms);
}
