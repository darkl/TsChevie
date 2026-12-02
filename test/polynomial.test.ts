import { describe, expect, it } from 'vitest';
import { LaurentPolynomial, q } from '../src/index.js';

describe('exact Laurent arithmetic needed by Green tables', () => {
  it('preserves products and evaluations beyond safe integer precision', () => {
    const p = q.sub(1).mul(q.add(1));
    expect(p.equals(q.pow(2).sub(1))).toBe(true);
    expect(p.evaluate(2n ** 40n).toBigInt()).toBe(2n ** 80n - 1n);
    expect(p.toString()).toBe('q^2 - 1');
    expect(p.toJSON()).toEqual({ coefficients: ['-1', '0', '1'], valuation: 0 });
  });
  it('normalizes valuation and evaluates negative powers exactly', () => {
    const p = new LaurentPolynomial([0n, 2n, 0n], -3);
    expect(p.valuation).toBe(-2);
    expect(p.degree).toBe(-2);
    expect(p.evaluate(2).toString()).toBe('1/2');
    expect(p.shift(2).equals(2)).toBe(true);
    expect(p.coefficient(0)).toBe(0n);
    expect(p.toString()).toBe('2q^-2');
    expect(() => p.evaluate(0)).toThrow();
  });
  it('checks exact division instead of rounding polynomial quotients', () => {
    expect(q.pow(2).sub(1).divExact(q.sub(1)).equals(q.add(1))).toBe(true);
    expect(q.add(1).mul(2).divExact(2).equals(q.add(1))).toBe(true);
    expect(() => q.divExact(2)).toThrow(/nonintegral/);
    expect(() => q.divExact(q.add(1))).toThrow(/exact/);
    expect(() => q.divExact(0)).toThrow();
    expect(() => LaurentPolynomial.of(1).divExact(q.add(1))).toThrow();
  });
  it('retains zero and power identities and rejects noninteger exponents', () => {
    const zero = new LaurentPolynomial([0n, 0n], 7);
    expect(zero.isZero).toBe(true);
    expect(zero.valuation).toBe(0);
    expect(zero.toString()).toBe('0');
    expect(zero.add(q).equals(q)).toBe(true);
    expect(q.add(zero).equals(q)).toBe(true);
    expect(zero.mul(q).equals(zero)).toBe(true);
    expect(zero.divExact(q).equals(zero)).toBe(true);
    expect(q.pow(0).equals(1)).toBe(true);
    expect(() => q.pow(-1)).toThrow();
    expect(() => new LaurentPolynomial([1], 0.5)).toThrow();
    expect(() => new LaurentPolynomial([1, 1], Number.MAX_SAFE_INTEGER)).toThrow(/precision/);
  });
});
