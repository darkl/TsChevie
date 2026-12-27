// Trace-negation orbit counts shared by the symplectic and orthogonal similitudes.
import { q, ZERO } from '../../../../algebra/LaurentPolynomial.js';
import { Rational } from '../../../../algebra/Rational.js';
import { RationalLaurentPolynomial as Polynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import { finiteField } from '../../../FiniteField.js';
import { mobius } from '../PrimaryCounting.js';
import type { DecoratedTraceOrbit, TraceOrbitCapacity } from '../TraceOrbits.js';
import { invariantSubsets } from './ScalarOrbitCounts.js';
import type { MultiplierSquareClass } from '../SymplecticClassTypes.js';

/** Exact polynomial on one inspectable field-size congruence branch. */
export type TraceClassCountBranch =
  | { readonly modulus: 4; readonly residue: 1 | 3; readonly polynomial: Polynomial }
  | { readonly modulus: 1; readonly residue: 0; readonly polynomial: Polynomial };

/** q-free count, with the q mod 4 correction for the trace-zero primary visible to callers. */
export interface TraceClassCount {
  readonly characteristic: 0 | 2;
  readonly branches: readonly TraceClassCountBranch[];
  /** Evaluate the unique active branch at a compatible prime power. @throws RangeError for another characteristic. */
  evaluate(fieldSize: number | bigint): Rational;
}

/** Sum two class multiplicities over a common denominator. */
export function addClassCounts(a: Polynomial, b: Polynomial): Polynomial {
  return new Polynomial(
    a.numerator.mul(b.denominator).add(b.numerator.mul(a.denominator)),
    a.denominator * b.denominator,
  );
}

function multiply(a: Polynomial, b: Polynomial): Polynomial {
  return new Polynomial(a.numerator.mul(b.numerator), a.denominator * b.denominator);
}

/** Multiply a class count by a rational index or multiplicity. */
export function scaleClassCount(a: Polynomial, n: number, d: number = 1): Polynomial {
  return new Polynomial(a.numerator.mul(n), a.denominator * BigInt(d));
}

/** Compatible field size for an ordinary or characteristic-two projective catalog. */
export function traceClassField(fieldSize: number | bigint, characteristic: 0 | 2): bigint {
  const field = finiteField(fieldSize, characteristic);
  if (characteristic === 0 && field.characteristic === 2) {
    throw new RangeError('The ordinary signed trace catalog requires odd characteristic');
  }
  return field.q;
}

/** Immutable exact congruence branches, without selecting a field during construction. */
export function traceClassCount(
  characteristic: 0 | 2,
  branches: readonly TraceClassCountBranch[],
): TraceClassCount {
  const frozen = Object.freeze(branches.map((branch) => Object.freeze({ ...branch })));
  return Object.freeze({
    characteristic,
    branches: frozen,
    evaluate(fieldSize: number | bigint): Rational {
      const size = traceClassField(fieldSize, characteristic);
      const branch = frozen.find((entry) => size % BigInt(entry.modulus) === BigInt(entry.residue));
      if (branch === undefined) {
        throw new Error('A compatible field must have a count branch');
      }
      return branch.polynomial.evaluate(size);
    },
  });
}

/**
 * Irreducible trace polynomials fixed by y -> -y. Apart from y, the degree
 * is 2e and y^(q^e)=-y. Odd-divisor Mobius inversion counts exact degree.
 * Its discriminant lies in F_(q^e), so the quadratic splits over F_(q^(2e)).
 * Remove y²-4mu at degree two for a nonsquare multiplier: it is self-dual.
 */
export function fixedTracePool(
  degree: number,
  sign: 1 | -1,
  branch: MultiplierSquareClass,
  residue: 1 | 3,
): Polynomial {
  if (degree === 1) {
    let square = residue === 1;
    if (branch === 'nonsquare') {
      square = !square;
    }
    return new Polynomial(Number((sign === 1) === square));
  }
  if (degree % 2 !== 0 || sign === -1) {
    return new Polynomial(0);
  }
  const e = degree / 2;
  let numerator = ZERO;
  for (let r = 1; r <= e; r += 2) {
    if (e % r === 0) {
      numerator = numerator.add(
        q
          .pow(e / r)
          .sub(1)
          .mul(mobius(r)),
      );
    }
  }
  if (degree === 2 && branch === 'nonsquare') {
    numerator = numerator.sub(degree);
  }
  return new Polynomial(numerator, degree);
}

/** Pick fixed primaries singly and nonfixed primaries only as complete negation pairs. */
function fixedSelection(
  pools: readonly TraceOrbitCapacity[],
  branch: MultiplierSquareClass,
  residue: 1 | 3,
  primary?: readonly DecoratedTraceOrbit[],
): Polynomial {
  let total = new Polynomial(1);
  for (const pool of pools) {
    const fixed = fixedTracePool(pool.degree, pool.sign, branch, residue);
    const paired = scaleClassCount(
      addClassCounts(pool.available, scaleClassCount(fixed, -1)),
      1,
      2,
    );
    const colors = new Map<string, number>();
    if (primary === undefined) {
      colors.set('1', pool.required);
    } else {
      for (const block of primary) {
        if (block.degree === pool.degree && block.sign === pool.sign) {
          const key = block.partition.join(',');
          colors.set(key, (colors.get(key) ?? 0) + 1);
        }
      }
    }
    const sum = invariantSubsets(
      [
        [1, fixed],
        [2, paired],
      ],
      [...colors.values()],
    );
    total = multiply(total, sum);
  }
  return total;
}

/** Exact scalar strata: fixed sets have order two; free negation orbits have size two. */
export function projectiveTraceMultiplicity(
  total: Polynomial,
  pools: readonly TraceOrbitCapacity[],
  branch: MultiplierSquareClass,
  order: 1 | 2,
  characteristic: 0 | 2,
  decoration?: {
    readonly primary: readonly DecoratedTraceOrbit[];
    readonly selfDualFixed: boolean;
  },
): TraceClassCount {
  if (characteristic === 2) {
    return traceClassCount(2, [{ modulus: 1, residue: 0, polynomial: total }]);
  }
  return traceClassCount(
    0,
    ([1, 3] as const).map((residue) => {
      if (decoration !== undefined && !decoration.selfDualFixed) {
        let polynomial = new Polynomial(0);
        if (order === 1) {
          polynomial = total;
        }
        return { modulus: 4 as const, residue, polynomial };
      }
      const fixed = fixedSelection(pools, branch, residue, decoration?.primary);
      let polynomial = fixed;
      if (order === 1) {
        polynomial = scaleClassCount(addClassCounts(total, scaleClassCount(fixed, -1)), 1, 2);
      }
      return { modulus: 4 as const, residue, polynomial };
    }),
  );
}

/** Multiply both field branches by the same rational polynomial, e.g. the scalar fibre. */
export function scaleTraceClassCount(count: TraceClassCount, factor: Polynomial): TraceClassCount {
  return traceClassCount(
    count.characteristic,
    count.branches.map((branch) => ({
      ...branch,
      polynomial: multiply(branch.polynomial, factor),
    })),
  );
}

/** Add family multiplicities while retaining their exact field branches. */
export function sumTraceClassCounts(
  counts: Iterable<TraceClassCount>,
  characteristic: 0 | 2,
): TraceClassCount {
  const sums = [new Polynomial(0), new Polynomial(0)];
  for (const count of counts) {
    for (const [i, branch] of count.branches.entries()) {
      sums[i] = addClassCounts(sums[i], branch.polynomial);
    }
  }
  if (characteristic === 2) {
    return traceClassCount(2, [{ modulus: 1, residue: 0, polynomial: sums[0] }]);
  }
  return traceClassCount(0, [
    { modulus: 4, residue: 1, polynomial: sums[0] },
    { modulus: 4, residue: 3, polynomial: sums[1] },
  ]);
}
