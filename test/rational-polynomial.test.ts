import { describe, expect, it } from 'vitest';
import { RationalLaurentPolynomial } from '../src/algebra/RationalLaurentPolynomial.js';
import { LaurentPolynomial, q } from '../src/algebra/LaurentPolynomial.js';

describe('rational coefficients for exceptional unipotent values', () => {
  it('normalizes common factors and signs without rounding', () => {
    const p = new RationalLaurentPolynomial(q.mul(-2).add(-4), -6);
    expect(p.numerator.equals(q.add(2))).toBe(true);
    expect(p.denominator).toBe(3n);
    expect(p.coefficients.map(String)).toEqual(['2/3', '1/3']);
    expect(p.coefficient(3).toString()).toBe('0');
    expect(p.coefficient(1).toString()).toBe('1/3');
    expect(p.toJSON()).toEqual({ coefficients: ['2/3', '1/3'], valuation: 0 });
    expect(p.toString()).toBe('(q + 2)/3');
    expect(p.evaluate(7).toBigInt()).toBe(3n);
    expect(p.evaluate(5).toString()).toBe('7/3');
    expect(Object.isFrozen(p)).toBe(true);
    expect(Object.isFrozen(p.coefficients)).toBe(true);
  });
  it('compares integral and fractional polynomials exactly', () => {
    const p = new RationalLaurentPolynomial(q.mul(3), 3);
    expect(p.equals(q)).toBe(true);
    expect(p.toString()).toBe('q');
    expect(p.equals(1)).toBe(false);
    expect(p.equals(new RationalLaurentPolynomial(q.mul(2), 2))).toBe(true);
    expect(new RationalLaurentPolynomial(4, 2).equals(2n)).toBe(true);
    expect(p.degree).toBe(1);
    expect(p.valuation).toBe(1);
  });
  it('handles zero, negative powers, and arbitrarily large evaluations', () => {
    const zero = new RationalLaurentPolynomial(new LaurentPolynomial([]), 6);
    expect(zero.denominator).toBe(1n);
    expect(zero.isZero).toBe(true);
    expect(zero.degree).toBe(-Infinity);
    expect(zero.toString()).toBe('0');
    expect(new RationalLaurentPolynomial(q.shift(-2), 3).evaluate(2).toString()).toBe('1/6');
    expect(new RationalLaurentPolynomial(q.pow(5).sub(q), 3).evaluate(7n ** 16n).toBigInt()).toBe(
      ((7n ** 16n) ** 5n - 7n ** 16n) / 3n,
    );
    expect(() => new RationalLaurentPolynomial(q, 0)).toThrow(/nonzero/);
  });
});
