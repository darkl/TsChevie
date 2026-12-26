import { LaurentPolynomial, ONE } from '../../../algebra/LaurentPolynomial.js';
import { gcd, lcm, type Rational } from '../../../algebra/Rational.js';
import {
  RationalLaurentPolynomial,
  type ValuePolynomial,
} from '../../../algebra/RationalLaurentPolynomial.js';

/** Reconstruct one interpolated polynomial over a common denominator. */
export function recoveredPolynomial(coefficients: readonly Rational[]): ValuePolynomial {
  const denominator = coefficients.reduce((d, c) => lcm(d, c.denominator), 1n);
  const numerator = new LaurentPolynomial(
    coefficients.map((c) => c.numerator * (denominator / c.denominator)),
  );
  if (denominator === 1n) {
    return numerator;
  }
  return new RationalLaurentPolynomial(numerator, denominator);
}

/** Read either coefficient domain without allocating a rational wrapper for integral entries. */
export function valueParts(p: ValuePolynomial): readonly [LaurentPolynomial, bigint] {
  if (p instanceof RationalLaurentPolynomial) {
    return [p.numerator, p.denominator];
  }
  return [p, 1n];
}

/** Normalize an integral polynomial without changing an existing rational denominator. */
export function rationalValue(value: ValuePolynomial): RationalLaurentPolynomial {
  if (value instanceof RationalLaurentPolynomial) {
    return value;
  }
  return new RationalLaurentPolynomial(value);
}

function productParts(values: readonly ValuePolynomial[]): readonly [LaurentPolynomial, bigint] {
  let numerator = ONE;
  let denominator = 1n;
  for (const value of values) {
    const [p, d] = valueParts(value);
    numerator = numerator.mul(p);
    denominator *= d;
  }
  return [numerator, denominator];
}

/** Exact product of local coefficient polynomials in the ambient field variable. */
export function valueProduct(values: readonly ValuePolynomial[]): ValuePolynomial {
  return new RationalLaurentPolynomial(...productParts(values));
}

/**
 * Cancel a common column or centralizer in Q[q,q⁻¹] after assembling the numerator.
 * The primitive divisor divides the integral numerator by Gauss's lemma. Its
 * content contributes only to the rational scalar, including at negative valuations.
 * @throws RangeError if the divisor is zero or the quotient is not a Laurent polynomial.
 */
export function valueQuotient(
  factors: readonly ValuePolynomial[],
  divisor: ValuePolynomial,
): RationalLaurentPolynomial {
  const [top, denominator] = productParts(factors);
  const [bottom, scale] = valueParts(divisor);
  const content = bottom.coefficients.reduce((d, c) => gcd(d, c), 0n);
  const primitive = bottom.divExact(content);
  return new RationalLaurentPolynomial(top.divExact(primitive).mul(scale), denominator * content);
}
