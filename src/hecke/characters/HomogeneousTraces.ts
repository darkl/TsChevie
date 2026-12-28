import { MultivariateLaurentPolynomial as Polynomial } from '../../algebra/MultivariateLaurentPolynomial.js';
import type { HeckeParameters } from '../HeckeTypes.js';
import type { HeckeCharacterValues } from './HeckeCharacterTypes.js';

/**
 * q^valuation (A(q) + v B(q)), with coefficients in increasing order and v^2=q.
 * Omitting the odd part means the trace descends to the base ring. In E8 the
 * same trace can have nonzero coefficients in both parts.
 */
export type HeckeTracePolynomial = readonly [
  valuation: number,
  even: readonly bigint[],
  odd?: readonly bigint[],
];

/** Freeze the source polynomials and both coefficient vectors once per data block. */
export function freezeTracePolynomials(
  polynomials: readonly HeckeTracePolynomial[],
): readonly HeckeTracePolynomial[] {
  for (const trace of polynomials) {
    Object.freeze(trace[1]);
    if (trace[2] !== undefined) {
      Object.freeze(trace[2]);
    }
    Object.freeze(trace);
  }
  return Object.freeze(polynomials);
}

type TraceEvaluator = (
  trace: HeckeTracePolynomial,
  length: number,
  root?: Polynomial,
) => Polynomial;

/**
 * Share powers across individual entries and the complete table. For q=-a/b
 * and v=r/(-b), the homogeneous lift of c q^k v^e has the polynomial form
 * c a^k (-b)^(length-k-e) r^e. Source bounds ensure nonnegative exponents.
 * This also evaluates the polynomial extension to zero roots.
 */
export function homogeneousTraceEvaluator(roots: HeckeParameters[number]): TraceEvaluator {
  const aPowers: Polynomial[] = [],
    minusBPowers: Polynomial[] = [];
  const [a, b] = roots;
  let minusB: Polynomial | undefined;
  function part(valuation: number, coefficients: readonly bigint[], degree: number): Polynomial {
    let value = Polynomial.of(0);
    for (const [i, c] of coefficients.entries()) {
      if (c === 0n) {
        continue;
      }
      const k = valuation + i;
      const left = (aPowers[k] ??= a.pow(k));
      const right = (minusBPowers[degree - k] ??= (minusB ??= b.neg()).pow(degree - k));
      value = value.add(left.mul(right).mul(c));
    }
    return value;
  }
  return ([valuation, even, odd], length, root) => {
    if (odd === undefined) {
      return part(valuation, even, length);
    }
    if (root === undefined) {
      throw new RangeError(
        'This Hecke trace needs a splitting root. Supply rootParameter with r^2=-ab or use squared parameters',
      );
    }
    return part(valuation, even, length).add(part(valuation, odd, length - 1).mul(root));
  };
}

/** Evaluate a complete matrix of normalized traces in one common ordered pair. */
export function homogeneousHeckeTraces(
  roots: HeckeParameters[number],
  lengths: readonly number[],
  polynomials: readonly HeckeTracePolynomial[],
  indices: readonly (readonly number[])[],
): HeckeCharacterValues {
  const evaluate = homogeneousTraceEvaluator(roots);
  return Object.freeze(
    indices.map((row) =>
      Object.freeze(row.map((index, j) => evaluate(polynomials[index], lengths[j]))),
    ),
  );
}
