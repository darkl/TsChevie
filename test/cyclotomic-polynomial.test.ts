import { describe, expect, it } from 'vitest';
import {
  Cyclotomic3,
  CyclotomicLaurentPolynomial as P,
  Rational,
  RationalLaurentPolynomial,
  LaurentPolynomial,
  q,
  zeta3,
} from '../src/index.js';
const Q = P.of(q);

describe('Laurent polynomials over Q(zeta3)', () => {
  it('factors Phi3 and divides exactly over the coefficient field', () => {
    const a = Q.sub(zeta3),
      b = Q.sub(zeta3.conjugate()),
      phi3 = Q.pow(2).add(Q).add(1);
    expect(a.mul(b).equals(phi3)).toBe(true);
    expect(phi3.divExact(a).equals(b)).toBe(true);
    expect(phi3.evaluate(zeta3).isZero).toBe(true);
    expect(Q.divExact(zeta3).equals(Q.mul(zeta3.conjugate()))).toBe(true);
    expect(P.of(1).divExact(Q).valuation).toBe(-1);
  });
  it('lifts existing integer and rational APIs without changing them', () => {
    const integer = q.pow(2).sub(1),
      rational = new RationalLaurentPolynomial(integer, 3);
    expect(P.of(integer).toJSON()).toEqual({
      coefficients: [
        { a: '-1', b: '0' },
        { a: '0', b: '0' },
        { a: '1', b: '0' },
      ],
      valuation: 0,
    });
    expect(P.of(rational).evaluate(5).toRational().equals(rational.evaluate(5))).toBe(true);
    expect(P.of(new Rational(2, 3)).evaluate(5).toRational().toString()).toBe('2/3');
    expect(integer.coefficients).toEqual([-1n, 0n, 1n]);
    expect(rational.toJSON()).toEqual({ coefficients: ['-1/3', '0', '1/3'], valuation: 0 });
    expect(integer.evaluate(5).toBigInt()).toBe(24n);
  });
  it('normalizes zero coefficients and negative valuations', () => {
    const p = new P([0, zeta3, 0], -3);
    expect(p.valuation).toBe(-2);
    expect(p.degree).toBe(-2);
    expect(p.coefficient(0).isZero).toBe(true);
    expect(p.evaluate(3).toJSON()).toEqual({ a: '0', b: '1/9' });
    expect(p.shift(2).equals(zeta3)).toBe(true);
    expect(p.conjugate().conjugate().equals(p)).toBe(true);
    expect(p.toString()).toBe('(zeta3)*q^-2');
    expect(Object.isFrozen(p)).toBe(true);
    expect(Object.isFrozen(p.coefficients)).toBe(true);
    const zero = new P([0, 0], 4);
    expect(zero.isZero).toBe(true);
    expect(zero.valuation).toBe(0);
    expect(zero.degree).toBe(-Infinity);
    expect(zero.toJSON()).toEqual({ coefficients: [], valuation: 0 });
    expect(zero.toString()).toBe('0');
    expect(zero.add(p).equals(p)).toBe(true);
    expect(p.add(zero).equals(p)).toBe(true);
    expect(zero.mul(p).isZero).toBe(true);
    expect(zero.divExact(p).isZero).toBe(true);
    expect(P.of(p)).toBe(p);
    expect(Q.pow(0).equals(1)).toBe(true);
  });
  it('represents the characteristic-3 reference coefficients and large specializations', () => {
    const p = new P([new Cyclotomic3(new Rational(-2, 3), -1)], 1);
    expect(p.evaluate(3).toJSON()).toEqual({ a: '-2', b: '-3' });
    const field = 3n ** 30n;
    expect(p.evaluate(field).toJSON()).toEqual({
      a: String((-2n * field) / 3n),
      b: String(-field),
    });
    const norm = p.mul(p.conjugate());
    expect(norm.coefficients.every((c) => c.isRational)).toBe(true);
    expect(norm.evaluate(field).equals(p.evaluate(field).norm())).toBe(true);
    expect(p.neg().add(p).isZero).toBe(true);
    expect(new P([1, new Cyclotomic3(-2, -3)]).toString()).toBe('(-2 - 3*zeta3)*q + 1');
    expect(new P([0, -1, 2]).toString()).toBe('2*q^2 - q');
    expect(P.of(new LaurentPolynomial([])).isZero).toBe(true);
  });
  it('rejects nonexact division and invalid valuations and powers', () => {
    expect(() => Q.divExact(Q.add(1))).toThrow(/exact/);
    expect(() => P.of(1).divExact(Q.add(1))).toThrow(/exact/);
    expect(() => Q.divExact(0)).toThrow(/zero/);
    expect(() => Q.pow(-1)).toThrow(/nonnegative/);
    expect(() => Q.pow(0.5)).toThrow(/integer/);
    expect(() => new P([1], 0.5)).toThrow(/integer/);
    expect(() => new P([1, 1], Number.MAX_SAFE_INTEGER)).toThrow(/precision/);
    expect(() => Q.shift(Number.MAX_SAFE_INTEGER)).toThrow(/precision/);
    expect(() => Q.shift(0.5)).toThrow(/integer/);
    expect(() => new P([zeta3], -1).evaluate(0)).toThrow(/zero/);
  });
});
