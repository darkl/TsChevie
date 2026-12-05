import { expect, it } from 'vitest';
import { CyclotomicHalfPolynomial as P, CyclotomicNumber as C, Rational } from '../src/index.js';

it('multiplies exact half-Laurent polynomials across coefficient fields', () => {
  const a = new P([C.rootOfUnity(3), new Rational(1, 2)], -1.5);
  const b = new P([C.rootOfUnity(4), -2], 0.5);
  const expected = new P(
    [
      C.rootOfUnity(12, 7),
      C.rootOfUnity(4).mul(new Rational(1, 2)).sub(C.rootOfUnity(3).mul(2)),
      -1,
    ],
    -1,
  );
  expect(a.mul(b).toCanonical(24)).toEqual(expected.toCanonical(24));
  expect(a.mul(b).toCanonical(24)).toEqual(b.mul(a).toCanonical(24));
  expect(a.mul(new P([])).isZero).toBe(true);
  expect(a.mul(b.add(a)).toCanonical(24)).toEqual(a.mul(b).add(a.mul(a)).toCanonical(24));
});
