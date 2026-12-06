import { expect, it } from 'vitest';
import {
  LaurentPolynomial,
  SquareRootLaurentPolynomial as P,
  QuadraticNumber as Q,
  Rational,
  RationalLaurentPolynomial,
} from '../src/index.js';

it('normalizes exact square roots and rational coordinates', () => {
  expect(new Q(new Rational(2, 4), new Rational(1, 3), 12).toJSON()).toEqual({
    a: '1/2',
    b: '2/3',
    radicand: '3',
  });
  expect(new Q(1, 2, 9).toBigInt()).toBe(7n);
  expect(new Q(0, 1, 27).toJSON()).toEqual({ a: '0', b: '3', radicand: '3' });
  const huge = 100000000000000000003n;
  expect(new Q(0, 1, huge * huge).toBigInt()).toBe(huge);
  expect(new Q(1, 0, 37).toJSON()).toEqual({ a: '1', b: '0', radicand: '1' });
  expect(Object.isFrozen(Q.of(2))).toBe(true);
});

it('computes exact quadratic arithmetic and rejects incompatible fields', () => {
  const x = new Q(1, 2, 3);
  expect(x.mul(new Q(1, -2, 3)).toBigInt()).toBe(-11n);
  expect(x.div(x).toBigInt()).toBe(1n);
  expect(
    x
      .add(2)
      .sub(3)
      .equals(new Q(0, 2, 3)),
  ).toBe(true);
  expect(x.neg().add(x).toBigInt()).toBe(0n);
  expect(new Q(1, 2, 12).equals(new Q(1, 4, 3))).toBe(true);
  expect(x.equals(new Q(1, 2, 5))).toBe(false);
  expect(() => x.add(new Q(0, 1, 5))).toThrow(/field/);
  expect(() => x.toBigInt()).toThrow(/integer/);
  expect(() => x.div(0)).toThrow(/zero/);
  expect(() => new Q(0, 1, -1)).toThrow(/positive/);
});

it('stores exact half-integral Laurent exponents and specializes the positive square root', () => {
  const p = new P([new Rational(1, 2), 1, 0, -2], -0.5);
  expect(p.valuation).toBe(-0.5);
  expect(p.degree).toBe(1);
  expect(p.coefficient(-0.5).toString()).toBe('1/2');
  expect(p.coefficient(4).toString()).toBe('0');
  expect(p.toJSON()).toEqual({
    valuation: -1,
    exponentDenominator: 2,
    coefficients: ['1/2', '1', '0', '-2'],
  });
  expect(p.evaluate(3).toJSON()).toEqual({ a: '-5', b: '1/6', radicand: '3' });
  expect(p.evaluate(9).toJSON()).toEqual({ a: '-101/6', b: '0', radicand: '1' });
  expect(p.shift(0.5).valuation).toBe(0);
  expect(p.shift(0.5).coefficient(0).toString()).toBe('1/2');
  expect(p.isRational).toBe(false);
  expect(() => p.toRationalPolynomial()).toThrow(/squareRoots/);
  expect(() => new P([1], 0.1)).toThrow(/half/);
  expect(() => p.evaluate(0)).toThrow(/positive/);
});

it('lifts rational polynomials without changing their coefficients or scalar types', () => {
  for (const value of [
    new LaurentPolynomial([1, -2], -1),
    new RationalLaurentPolynomial(new LaurentPolynomial([2, 3], -2), 5),
  ]) {
    const p = P.of(value);
    expect(p.isRational).toBe(true);
    expect(P.of(p.toRationalPolynomial()).equals(P.of(value))).toBe(true);
    expect(p.evaluate(5).equals(value.evaluate(5))).toBe(true);
    expect(P.of(p)).toBe(p);
    expect(p.equals(P.of(value))).toBe(true);
  }
  const zero = new P([0, 0], -2.5);
  expect(zero.isZero).toBe(true);
  expect(zero.valuation).toBe(0);
  expect(zero.degree).toBe(-Infinity);
  expect(zero.toRationalPolynomial()).toBeInstanceOf(LaurentPolynomial);
  expect(P.of(3).toString()).toBe('3');
});
