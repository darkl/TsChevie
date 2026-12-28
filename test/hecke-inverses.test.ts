import { expect, it } from 'vitest';
import {
  Coxeter,
  HeckeAlgebra,
  MultivariateLaurentPolynomial as P,
  Rational,
} from '../src/index.js';
const a = P.variable('a'),
  b = P.variable('b'),
  c = P.variable('c'),
  d = P.variable('d');
it('inverts generic single T terms in reverse generator order and preserves exact scalars', () => {
  const W = new Coxeter('G', 2),
    H = new HeckeAlgebra(W, [
      [a, b],
      [c, d],
    ]);
  const factor = a.pow(-3).mul(new Rational(2n ** 90n, 3n));
  for (const word of [[], [0], [1], [0, 1], [0, 1, 0, 1, 0, 1]]) {
    const h = H.basis(word).scale(factor),
      inverse = h.inverse();
    expect(h.mul(inverse).equals(H.one)).toBe(true);
    expect(inverse.mul(h).equals(H.one)).toBe(true);
    expect(inverse.algebra).toBe(H);
    if (word.length > 1) {
      let expected = H.scalar(factor.pow(-1));
      for (const s of [...word].reverse()) {
        expected = expected.mul(H.generator(s).inverse());
      }
      expect(inverse.equals(expected)).toBe(true);
    }
  }
});
it('guards the single-term and Laurent-unit domains while permitting irrelevant singular parameters', () => {
  const H = new HeckeAlgebra(new Coxeter('G', 2), [
    [0, -1],
    [a, -1],
  ]);
  expect(H.generator(1).inverse().mul(H.generator(1)).equals(H.one)).toBe(true);
  expect(() => H.generator(0).inverse()).toThrow(/unit|monomial|zero/i);
  expect(() => H.zero.inverse()).toThrow(/single.*term/);
  expect(() => H.generator(1).add(1).inverse()).toThrow(/single.*term/);
  expect(() => H.basis([1]).scale(a.add(1)).inverse()).toThrow(/unit|monomial/i);
});
