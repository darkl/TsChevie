import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import * as coxeter from '../src/coxeter/Coxeter.js';
import * as hecke from '../src/hecke/index.js';
import type { HeckeNormalization } from '../src/hecke/index.js';

const P = api.MultivariateLaurentPolynomial;
const v = P.variable('v');

function makeBasis(
  W: api.Coxeter,
  weights: readonly number[],
  normalization: HeckeNormalization = 'standard',
) {
  const H = new api.HeckeAlgebra(
    W,
    weights.map((a) => {
      if (normalization === 'normalized') {
        return [v.pow(a), v.pow(-a).neg()] as const;
      }
      return [v.pow(2 * a), -1] as const;
    }),
  );
  return new api.KazhdanLusztigBasis(H, weights, { normalization });
}

for (const normalization of ['standard', 'normalized'] as const) {
  it(normalization + ': simple C-prime formula and multiplicative semilinear bar', () => {
    const C = makeBasis(new api.Coxeter('B', 2), [1, 2], normalization);
    const H = C.algebra;
    for (const [s, a] of C.weights.entries()) {
      expect(C.basis([s]).equals(C.normalizedBasis([s]).add(v.pow(-a)))).toBe(true);
      expect(C.bar(C.basis([s])).equals(C.basis([s]))).toBe(true);
      expect(C.bar(H.generator(s)).mul(H.generator(s)).equals(H.one)).toBe(true);
      expect(
        H.generator(s)
          .mul(C.bar(H.generator(s)))
          .equals(H.one),
      ).toBe(true);
    }
    const coefficient = v
      .pow(3)
      .mul(new api.Rational(2n ** 80n, 3n))
      .sub(v.pow(-2));
    const a = H.generator(0).add(1);
    const b = H.generator(1).sub(v);
    expect(C.bar(a.mul(b)).equals(C.bar(a).mul(C.bar(b)))).toBe(true);
    expect(C.bar(a.mul(b)).equals(C.bar(b).mul(C.bar(a)))).toBe(false);
    expect(C.bar(a.scale(coefficient)).equals(C.bar(a).scale(C.barCoefficient(coefficient)))).toBe(
      true,
    );
    expect(C.bar(a.add(b)).equals(C.bar(a).add(C.bar(b)))).toBe(true);
    expect(C.bar(C.bar(a.scale(coefficient))).equals(a.scale(coefficient))).toBe(true);
    expect(C.bar(H.zero).isZero).toBe(true);
    expect(C.barCoefficient(new api.Rational(2, 3)).equals(new api.Rational(2, 3))).toBe(true);
  });
}

it('corrects products of simple C-prime elements and interprets inputs as group elements', () => {
  const C = makeBasis(new api.Coxeter('A', 2), [1, 1]);
  const product = C.basis([0])
    .mul(C.basis([1]))
    .mul(C.basis([0]));
  expect(product.equals(C.basis([0, 1, 0]).add(C.basis([0])))).toBe(true);
  expect(C.basis([0, 1, 0])).toBe(C.basis([1, 0, 1]));
  expect(C.basis([0, 0])).toBe(C.basis([]));
  expect(C.weight([0, 0])).toBe(0);
  expect(C.weight([0, 1, 0])).toBe(3);
  expect(C.normalizedBasis([0, 0]).equals(C.algebra.one)).toBe(true);
  expect(
    C.basis([0])
      .mul(C.basis([0]))
      .equals(C.basis([])),
  ).toBe(false);
});

it('changes the unequal correction at a weight wall instead of substituting into the equal basis', () => {
  const W = new api.Coxeter('B', 2);
  const equal = makeBasis(W, [1, 1], 'normalized');
  const unequal = makeBasis(W, [1, 2], 'normalized');
  const product = (C: api.KazhdanLusztigBasis) =>
    C.basis([0])
      .mul(C.basis([1]))
      .mul(C.basis([0]));
  expect(
    product(equal)
      .sub(equal.basis([0, 1, 0]))
      .equals(equal.basis([0])),
  ).toBe(true);
  expect(product(unequal).equals(unequal.basis([0, 1, 0]))).toBe(true);
  const reverseProduct = unequal
    .basis([1])
    .mul(unequal.basis([0]))
    .mul(unequal.basis([1]));
  expect(
    reverseProduct.sub(unequal.basis([1, 0, 1])).equals(unequal.basis([1]).scale(v.add(v.pow(-1)))),
  ).toBe(true);
});

it('retains the nonconstant A3 singular Kazhdan-Lusztig polynomial', () => {
  const C = makeBasis(new api.Coxeter('A', 3), [1, 1, 1]);
  // The permutation 3412 has P_(1,3412)(v^2)=1+v^2.
  expect(C.basis([1, 0, 2, 1]).coefficient([]).toCanonical(['v'])).toEqual([
    [[-4], '1'],
    [[-2], '1'],
  ]);
});

it('factors the triangular basis on commuting independent components', () => {
  const C = makeBasis(
    new api.Coxeter([
      [2, 0],
      [0, 2],
    ]),
    [2, 3],
  );
  expect(C.basis([0, 1]).equals(C.basis([0]).mul(C.basis([1])))).toBe(true);
  expect(C.weight([0, 1])).toBe(5);
  expect(C.bar(C.basis([0, 1])).equals(C.basis([0, 1]))).toBe(true);
});

it('transports the weight function and C-prime coefficients with the paired B2 root frame', () => {
  const W = new api.Coxeter('B', 2);
  const order = [1, 0];
  const reordered = new api.Coxeter(order.map((i) => order.map((j) => W.cartan[i][j])));
  const first = makeBasis(W, [1, 3]);
  const second = makeBasis(reordered, [3, 1]);
  const flip = (word: readonly number[]): number[] => word.map((i) => 1 - i);
  const words = api.allwords(W);
  for (const word of words) {
    for (const lower of words) {
      expect(first.basis(word).coefficient(lower).toCanonical(['v'])).toEqual(
        second.basis(flip(word)).coefficient(flip(lower)).toCanonical(['v']),
      );
    }
    expect(first.weight(word)).toBe(second.weight(flip(word)));
  }
});

it('computes bar independently of C-prime and explores only reached elements in a large ambient group', () => {
  const enumeration = vi.spyOn(coxeter, 'allwords').mockImplementation(() => {
    throw new Error('Enumeration');
  });
  const basis = vi.spyOn(api.KazhdanLusztigBasis.prototype, 'basis');
  try {
    const C = makeBasis(new api.Coxeter('E', 8), Array<number>(8).fill(1));
    const h = C.algebra.T([0, 2]);
    expect(C.bar(C.bar(h)).equals(h)).toBe(true);
    expect(basis).not.toHaveBeenCalled();
    expect(C.bar(C.basis([0, 2, 3])).equals(C.basis([0, 2, 3]))).toBe(true);
    expect(enumeration).not.toHaveBeenCalled();
  } finally {
    basis.mockRestore();
    enumeration.mockRestore();
  }
});

it('preserves parent identity, immutable inputs, alternate variable names and barrel exports', () => {
  const u = P.variable('u');
  const H = new api.HeckeAlgebra(new api.Coxeter('A', 1), u.pow(4));
  const weights = [2];
  const C = new hecke.KazhdanLusztigBasis(H, weights, { variable: 'u' });
  weights[0] = 3;
  expect(C.algebra).toBe(H);
  expect(C.weights).toEqual([2]);
  expect(Object.isFrozen(C) && Object.isFrozen(C.weights) && Object.isFrozen(C.basis([0]))).toBe(
    true,
  );
  expect(C.basis([0]).coefficient([]).toString()).toBe('u^-2');
  expect(hecke.KazhdanLusztigBasis).toBe(api.KazhdanLusztigBasis);
  const other = new api.HeckeAlgebra(H.group, u.pow(4));
  expect(() => C.bar(other.one)).toThrow(/parent/);
  expect(() => C.barCoefficient(v)).toThrow(/coefficients/);
  expect(() => C.bar(H.scalar(v))).toThrow(/coefficients/);
  expect(() => C.basis([-1])).toThrow(RangeError);
  expect(() => C.normalizedBasis([1])).toThrow(RangeError);
  expect(() => C.weight([0.5])).toThrow(RangeError);
});

it('validates positive compatible weights and the explicit parameter normalization', () => {
  const W = new api.Coxeter('A', 2);
  const H = new api.HeckeAlgebra(W, v.pow(2));
  for (const weights of [
    [1],
    [0, 0],
    [-1, -1],
    [0.5, 0.5],
    [NaN, NaN],
    [Infinity, Infinity],
    [2 ** 53, 2 ** 53],
  ]) {
    expect(() => new api.KazhdanLusztigBasis(H, weights)).toThrow(/weight/i);
  }
  expect(() => new api.KazhdanLusztigBasis(H, [1, 2])).toThrow(/odd/);
  expect(() => new api.KazhdanLusztigBasis(H, [2, 2])).toThrow(/parameters/);
  expect(() => new api.KazhdanLusztigBasis(H, [1, 1], { normalization: 'normalized' })).toThrow(
    /parameters/,
  );
  expect(() => new api.KazhdanLusztigBasis(H, [1, 1], { variable: '' })).toThrow(RangeError);
  expect(() => new api.KazhdanLusztigBasis(new api.HeckeAlgebra(W), [1, 1])).toThrow(/parameters/);
  const a = new api.Coxeter('A', 1);
  for (const parameters of [0, P.variable('q'), v.pow(2).add(1)]) {
    expect(() => new api.KazhdanLusztigBasis(new api.HeckeAlgebra(a, parameters), [1])).toThrow(
      /parameters/,
    );
  }
});

it('detects unsafe weight sums without imposing a rank cap', () => {
  const C = makeBasis(
    new api.Coxeter([
      [2, 0],
      [0, 2],
    ]),
    [Number.MAX_SAFE_INTEGER, Number.MAX_SAFE_INTEGER],
    'normalized',
  );
  expect(C.weight([0])).toBe(Number.MAX_SAFE_INTEGER);
  expect(() => C.weight([0, 1])).toThrow(/exact integer/);
});

it('keeps the coefficient bar and identity basis for the trivial Coxeter group', () => {
  const C = makeBasis(new api.Coxeter([]), []);
  expect(C.basis([]).equals(C.algebra.one)).toBe(true);
  expect(C.normalizedBasis([]).equals(C.algebra.one)).toBe(true);
  expect(C.weight([])).toBe(0);
  expect(
    C.bar(C.algebra.scalar(v.pow(2)))
      .coefficient([])
      .equals(v.pow(-2)),
  ).toBe(true);
});
