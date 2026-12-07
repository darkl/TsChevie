import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import * as coxeter from '../src/coxeter/Coxeter.js';

it('satisfies the normalized quadratic relation with exact independent parameters', () => {
  const P = api.MultivariateLaurentPolynomial;
  const x = P.variable('x');
  const y = P.variable('y');
  const H = new api.HeckeAlgebra(new api.Coxeter('B', 2), [
    [x, -1],
    [y, -1],
  ]);
  for (const [s, q] of [x, y].entries()) {
    const T = H.generator(s);
    expect(T.mul(T).equals(T.scale(q.sub(1)).add(q))).toBe(true);
    expect(T.sub(q).mul(T.add(1)).isZero).toBe(true);
  }
});

it('supports the general CHEVIE two-root quadratic relation', () => {
  const P = api.MultivariateLaurentPolynomial;
  const a = P.variable('a');
  const b = P.variable('b');
  const H = new api.HeckeAlgebra(new api.Coxeter('A', 1), [[a, b]]);
  const T = H.generator(0);
  expect(T.sub(a).mul(T.sub(b)).isZero).toBe(true);
  expect(T.mul(T).equals(T.scale(a.add(b)).sub(a.mul(b)))).toBe(true);
});

for (const [family, braid] of [
  ['A', 3],
  ['B', 4],
  ['G', 6],
] as const) {
  it(`${family}2: braid independence, including a prefix and suffix`, () => {
    const P = api.MultivariateLaurentPolynomial;
    const x = P.variable('x');
    const y = P.variable('y');
    let second = y;
    if (braid % 2 !== 0) {
      second = x;
    }
    const H = new api.HeckeAlgebra(new api.Coxeter(family, 2), [
      [x, -1],
      [second, -1],
    ]);
    const firstWord = Array.from({ length: braid }, (_, i) => i % 2);
    const secondWord = Array.from({ length: braid }, (_, i) => (i + 1) % 2);
    expect(H.T(firstWord).equals(H.T(secondWord))).toBe(true);
    expect(H.T([0, 1, ...firstWord, 1, 0]).equals(H.T([0, 1, ...secondWord, 1, 0]))).toBe(true);
    expect(H.basis(firstWord).equals(H.basis(secondWord))).toBe(true);
    expect(H.T([0, 1]).equals(H.T([1, 0]))).toBe(false);
  });
}

it('distinguishes the standard basis at a group element from a written generator product', () => {
  const H = new api.HeckeAlgebra(new api.Coxeter('A', 2));
  expect(H.basis([0, 0]).equals(H.one)).toBe(true);
  expect(H.T([0, 0]).equals(H.one)).toBe(false);
  expect(H.T([0, 0]).coefficient([]).toString()).toBe('q');
  expect(H.T([0, 0]).coefficient([0]).toCanonical(['q'])).toEqual([
    [[0], '-1'],
    [[1], '1'],
  ]);
});

it('specializes to the group algebra on every A3 basis product', () => {
  const W = new api.Coxeter('A', 3);
  const H = new api.HeckeAlgebra(W, 1);
  const words = api.allwords(W);
  for (const a of words) {
    for (const b of words) {
      expect(
        H.basis(a)
          .mul(H.basis(b))
          .equals(H.basis([...a, ...b])),
      ).toBe(true);
    }
  }
});

it('includes the zero-Hecke and nil-Coxeter specializations', () => {
  const W = new api.Coxeter('A', 2);
  const zero = new api.HeckeAlgebra(W, 0);
  expect(zero.T([0, 0]).equals(zero.generator(0).neg())).toBe(true);
  const nil = new api.HeckeAlgebra(W, [
    [0, 0],
    [0, 0],
  ]);
  expect(nil.T([0, 0]).isZero).toBe(true);
  expect(nil.T([0, 1, 0]).equals(nil.T([1, 0, 1]))).toBe(true);
  expect(nil.T([0, 1, 0, 1]).isZero).toBe(true);
});

it('is associative on every A2 basis triple and distributive on exact linear combinations', () => {
  const W = new api.Coxeter('A', 2);
  const H = new api.HeckeAlgebra(W);
  const basis = api.allwords(W).map((w) => H.basis(w));
  for (const a of basis) {
    for (const b of basis) {
      for (const c of basis) {
        expect(
          a
            .mul(b)
            .mul(c)
            .equals(a.mul(b.mul(c))),
        ).toBe(true);
      }
    }
  }
  const a = H.generator(0)
    .scale(2n ** 80n)
    .add(new api.Rational(1, 3));
  const b = H.generator(1).sub(4);
  expect(a.mul(b.add(a)).equals(a.mul(b).add(a.mul(a)))).toBe(true);
  expect(a.pow(3).equals(a.mul(a).mul(a))).toBe(true);
});

it('handles commuting components and keeps immutable canonical sparse terms', () => {
  const H = new api.HeckeAlgebra(
    new api.Coxeter([
      [2, 0],
      [0, 2],
    ]),
  );
  expect(H.T([0, 1]).equals(H.T([1, 0]))).toBe(true);
  const a = H.element([
    { word: [0, 0], coefficient: 2 },
    { word: [], coefficient: -1 },
    { word: [1], coefficient: 0 },
  ]);
  expect(a.equals(H.one)).toBe(true);
  expect(Object.isFrozen(a) && Object.isFrozen(a.terms) && Object.isFrozen(a.terms[0].word)).toBe(
    true,
  );
  expect(H.zero.isZero).toBe(true);
  expect(H.zero.mul(a).isZero).toBe(true);
  expect(H.one.mul(a).equals(a)).toBe(true);
});

it('uses Coxeter descents without enumerating the ambient group', () => {
  const spy = vi.spyOn(coxeter, 'allwords').mockImplementation(() => {
    throw new Error('Enumeration');
  });
  try {
    const H = new api.HeckeAlgebra(new api.Coxeter('E', 8));
    const T = H.generator(7);
    const q = api.MultivariateLaurentPolynomial.variable('q');
    expect(T.mul(T).equals(T.scale(q.sub(1)).add(q))).toBe(true);
    expect(spy).not.toHaveBeenCalled();
  } finally {
    spy.mockRestore();
  }
});

it('validates parameter classes, parent algebras, words and integer powers', () => {
  const W = new api.Coxeter('A', 2);
  const P = api.MultivariateLaurentPolynomial;
  expect(
    () =>
      new api.HeckeAlgebra(W, [
        [P.variable('x'), -1],
        [P.variable('y'), -1],
      ]),
  ).toThrow(/parameter/i);
  expect(() => new api.HeckeAlgebra(W, [[1, -1]])).toThrow(/parameter/i);
  const H = new api.HeckeAlgebra(W);
  expect(() => H.T([2])).toThrow(RangeError);
  expect(() => H.basis([-1])).toThrow(RangeError);
  expect(() => H.generator(0).pow(-1)).toThrow(RangeError);
  expect(() => H.generator(0).pow(0.5)).toThrow(RangeError);
  const other = new api.HeckeAlgebra(W);
  expect(H.one.equals(other.one)).toBe(false);
  expect(() => H.one.add(other.one)).toThrow(/algebra/i);
  expect(() => H.one.mul(other.one)).toThrow(/algebra/i);
});

it('transports unequal parameters with a reordered B2 root frame', () => {
  const W = new api.Coxeter('B', 2);
  const reversed = new api.Coxeter([1, 0].map((i) => [1, 0].map((j) => W.cartan[i][j])));
  const x = api.MultivariateLaurentPolynomial.variable('x');
  const y = api.MultivariateLaurentPolynomial.variable('y');
  const original = new api.HeckeAlgebra(W, [
    [x, -1],
    [y, -1],
  ]);
  const transported = new api.HeckeAlgebra(reversed, [
    [y, -1],
    [x, -1],
  ]);
  const flip = (word: readonly number[]): number[] => word.map((i) => 1 - i);
  const words = api.allwords(W);
  for (const a of words) {
    for (const b of words) {
      const first = original.basis(a).mul(original.basis(b));
      const second = transported.basis(flip(a)).mul(transported.basis(flip(b)));
      for (const w of words) {
        expect(first.coefficient(w).toCanonical(['x', 'y'])).toEqual(
          second.coefficient(flip(w)).toCanonical(['x', 'y']),
        );
      }
    }
  }
});

it('retains the coefficient ring for the trivial Coxeter group', () => {
  const H = new api.HeckeAlgebra(new api.Coxeter([]));
  const x = api.MultivariateLaurentPolynomial.variable('x');
  expect(H.parameters).toEqual([]);
  expect(H.T([]).equals(H.one)).toBe(true);
  expect(H.scalar(x).mul(H.scalar(x)).coefficient([]).equals(x.pow(2))).toBe(true);
});
