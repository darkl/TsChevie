import { ONE } from '../../../../algebra/LaurentPolynomial.js';
import {
  RationalLaurentPolynomial,
  type ValuePolynomial,
} from '../../../../algebra/RationalLaurentPolynomial.js';

/** Normalize an integral polynomial without changing an existing rational denominator. */
export function rationalValue(value: ValuePolynomial): RationalLaurentPolynomial {
  if (value instanceof RationalLaurentPolynomial) {
    return value;
  }
  return new RationalLaurentPolynomial(value);
}

/** Exact product of local coefficient polynomials in the ambient field variable. */
export function valueProduct(values: readonly ValuePolynomial[]): ValuePolynomial {
  let numerator = ONE,
    denominator = 1n;
  for (const value of values) {
    const v = rationalValue(value);
    numerator = numerator.mul(v.numerator);
    denominator *= v.denominator;
  }
  return new RationalLaurentPolynomial(numerator, denominator);
}
