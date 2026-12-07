import { expect, it } from 'vitest';
import * as api from '../src/index.js';

it('normalizes exact fractions, duplicate variables and term order to one canonical format', () => {
  const P = api.MultivariateLaurentPolynomial;
  const a = new P([
    {
      powers: [
        ['y', -2],
        ['x', 1],
        ['x', 2],
      ],
      coefficient: new api.Rational(2, 4),
    },
    { powers: [], coefficient: 3 },
    { powers: [], coefficient: -3 },
  ]);
  const b = new P([
    {
      powers: [
        ['x', 3],
        ['y', -2],
      ],
      coefficient: new api.Rational(-3, -6),
    },
  ]);
  expect(a.equals(b)).toBe(true);
  expect(a.toCanonical(['x', 'y'])).toEqual([[[3, -2], '1/2']]);
  expect(a.toCanonical(['x', 'y'])).toEqual(b.toCanonical(['x', 'y']));
  expect(Object.isFrozen(a) && Object.isFrozen(a.terms) && Object.isFrozen(a.terms[0].powers)).toBe(
    true,
  );
});

it('computes exact multivariate products and cancels zero coefficients', () => {
  const P = api.MultivariateLaurentPolynomial;
  const x = P.variable('x');
  const y = P.variable('y');
  expect(
    x
      .add(y)
      .mul(x.sub(y))
      .equals(x.pow(2).sub(y.pow(2))),
  ).toBe(true);
  expect(x.sub(x).isZero).toBe(true);
  expect(x.pow(0).equals(1)).toBe(true);
  expect(
    P.of(2n ** 90n)
      .mul(new api.Rational(1, 3))
      .evaluate({})
      .toString(),
  ).toBe(new api.Rational(2n ** 90n, 3).toString());
});

it('supports negative integer monomial powers and exact evaluation', () => {
  const P = api.MultivariateLaurentPolynomial;
  const a = P.variable('x').mul(P.variable('y').pow(-2)).mul(-2).pow(-3);
  expect(a.toCanonical(['x', 'y'])).toEqual([[[-3, 6], '-1/8']]);
  expect(a.evaluate({ x: 2, y: 2 }).toString()).toBe('-1');
  expect(() => P.of(0).pow(-1)).toThrow(RangeError);
  expect(() => P.variable('x').add(1).pow(-1)).toThrow(/monomial/);
  expect(() => a.evaluate({ x: 0, y: 2 })).toThrow(RangeError);
  expect(() => a.evaluate({ x: 2 })).toThrow(/y/);
});

it('retains Laurent exponents beyond 32 bits and rejects unsafe exponents or malformed variable bases', () => {
  const P = api.MultivariateLaurentPolynomial;
  const x = P.variable('x');
  expect(x.pow(2 ** 32 + 1).toCanonical(['x'])).toEqual([[[2 ** 32 + 1], '1']]);
  expect(
    () =>
      new P([
        {
          powers: [
            ['x', Number.MAX_SAFE_INTEGER],
            ['x', 1],
          ],
          coefficient: 1,
        },
      ]),
  ).toThrow(RangeError);
  expect(() => x.toCanonical(['x', 'x'])).toThrow(RangeError);
  expect(() => x.toCanonical(['y'])).toThrow(RangeError);
  expect(() => P.variable('bad name')).toThrow(RangeError);
  expect(() => x.pow(0.5)).toThrow(RangeError);
});
