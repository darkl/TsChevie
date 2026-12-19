import { LaurentPolynomial, RationalLaurentPolynomial } from '../../src/index.js';
import type { EigenvalueExpression } from '../../src/index.js';

// Formal coefficient and AST arithmetic only. Expected values remain in independent source fixtures.
export function addCoefficient(
  left: RationalLaurentPolynomial,
  right: RationalLaurentPolynomial,
): RationalLaurentPolynomial {
  return new RationalLaurentPolynomial(
    left.numerator.mul(right.denominator).add(right.numerator.mul(left.denominator)),
    left.denominator * right.denominator,
  );
}

export function polynomialResidue(
  value: LaurentPolynomial,
  modulus: LaurentPolynomial,
): LaurentPolynomial {
  let result = value;
  while (!result.isZero && result.degree >= modulus.degree) {
    result = result.sub(
      modulus.mul(result.coefficient(result.degree)).shift(result.degree - modulus.degree),
    );
  }
  return result;
}

/** Independent exponent arithmetic for a chart with one named eigenvalue. */
export function singleParameterPower(value: EigenvalueExpression): LaurentPolynomial {
  switch (value.kind) {
    case 'constant':
      if (value.value !== 1) throw new Error('Unexpected negative constant in the chart');
      return LaurentPolynomial.of(0);
    case 'eigenvalue':
      return LaurentPolynomial.of(1);
    case 'power':
      return singleParameterPower(value.value).mul(value.exponent);
    case 'frobenius':
      return singleParameterPower(value.value).shift(value.power);
    case 'product':
      return value.factors.reduce(
        (sum, factor) => sum.add(singleParameterPower(factor)),
        LaurentPolynomial.of(0),
      );
    default:
      throw new Error('Unexpected expression in the independent single-variable oracle');
  }
}

// Independent formal exponent inspection; no series/Green helper supplies an expected value.
export function twoParameterPowers(
  value: EigenvalueExpression,
): readonly [LaurentPolynomial, LaurentPolynomial] {
  const zero = LaurentPolynomial.of(0),
    one = LaurentPolynomial.of(1);
  switch (value.kind) {
    case 'constant':
      if (value.value !== 1) throw new Error('Unexpected negative chart constant');
      return [zero, zero];
    case 'eigenvalue':
      if (value.name === 'a') return [one, zero];
      if (value.name === 'b') return [zero, one];
      throw new Error('Unexpected variable');
    case 'power': {
      const p = twoParameterPowers(value.value);
      return [p[0].mul(value.exponent), p[1].mul(value.exponent)];
    }
    case 'frobenius': {
      const p = twoParameterPowers(value.value);
      return [p[0].shift(value.power), p[1].shift(value.power)];
    }
    case 'product':
      return value.factors.reduce<readonly [LaurentPolynomial, LaurentPolynomial]>(
        (s, x) => {
          const p = twoParameterPowers(x);
          return [s[0].add(p[0]), s[1].add(p[1])];
        },
        [zero, zero],
      );
    default:
      throw new Error('Unexpected expression in the independent phase oracle');
  }
}
