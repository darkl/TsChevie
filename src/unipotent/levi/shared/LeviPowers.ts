// Levi character conventions follow MIT Chevie.jl Uch.jl and Lusztig.jl.
// Jean Michel & Goetz Pfeiffer (C) 1994-2001.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import { Rational } from '../../../algebra/Rational.js';
import {
  RationalLaurentPolynomial,
  type ValuePolynomial,
} from '../../../algebra/RationalLaurentPolynomial.js';
import { LaurentPolynomial } from '../../../algebra/LaurentPolynomial.js';

/** Substitute q^degree into an integral factor degree or order product, preserving Laurent exponents. */
export function integralLeviPolynomialPower(
  polynomial: ValuePolynomial,
  degree: number,
): LaurentPolynomial {
  if (polynomial.isZero) {
    return new LaurentPolynomial([]);
  }

  const result = Array<bigint>((polynomial.coefficients.length - 1) * degree + 1).fill(0n);

  for (const [i, coefficient] of polynomial.coefficients.entries()) {
    result[i * degree] = Rational.of(coefficient).toBigInt();
  }

  return new LaurentPolynomial(result, degree * polynomial.valuation);
}

/** Substitute q^degree in an exact rational Laurent polynomial, preserving its common denominator. */
export function rationalLeviPolynomialPower(
  polynomial: ValuePolynomial,
  degree: number,
): ValuePolynomial {
  if (!Number.isSafeInteger(degree) || degree < 1) {
    throw new RangeError('Rational Levi field degree must be a positive safe integer');
  }

  if (polynomial instanceof RationalLaurentPolynomial) {
    return new RationalLaurentPolynomial(
      integralLeviPolynomialPower(polynomial.numerator, degree),
      polynomial.denominator,
    );
  }

  return integralLeviPolynomialPower(polynomial, degree);
}
