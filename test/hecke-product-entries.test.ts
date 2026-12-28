import { expect, it, vi } from 'vitest';
import { blockDiagonal } from '../src/algebra/Matrix.js';
import { cartanmat, Coxeter } from '../src/coxeter/index.js';
import {
  HeckeAlgebra,
  heckeCharacterTable,
  MultivariateLaurentPolynomial as P,
} from '../src/hecke/index.js';
import * as strips from '../src/hecke/characters/BrokenStrips.js';

const x = P.variable('x'),
  y = P.variable('y');

it('visits one full hook for a single A3 cycle in a product and reuses it in the dense table', () => {
  const W = new Coxeter(blockDiagonal(cartanmat('A', 3), [[2]]));
  const T = heckeCharacterTable(new HeckeAlgebra(W, x));
  const spy = vi.spyOn(strips, 'brokenStrips');
  try {
    const value = T.value([4, 1], [4, 1]);
    expect(value.equals(x.pow(4))).toBe(true);
    expect(spy).toHaveBeenCalledTimes(2);
    expect(spy.mock.calls).toEqual([
      [[4], 4],
      [[2], 2],
    ]);
    expect(T.value(9, 9)).toBe(value);
    expect(T.values[9][9]).toBe(value);
    expect(T.values).toBe(T.values);
  } finally {
    spy.mockRestore();
  }
});

it('retains invariant entries in a G2 product whose determinant product has no square root', () => {
  const W = new Coxeter(blockDiagonal(cartanmat('G', 2), [[2]]));
  const T = heckeCharacterTable(
    new HeckeAlgebra(W, [
      [x, -1],
      [y, -1],
      [x, -1],
    ]),
  );
  expect(T.value([0, 1], [3, 1]).equals(x.pow(2).mul(y))).toBe(true);
  expect(T.value([4, 1], [0, 1]).equals(x.mul(2))).toBe(true);
  expect(T.value([5, 1], [4, 1]).equals(x.pow(2).mul(y).neg())).toBe(true);
  expect(() => T.value([4, 1], [3, 1])).toThrow(/rootProduct/);
  expect(() => T.value([5, 0], [5, 1])).toThrow(/rootProduct/);
  expect(() => T.values).toThrow(/rootProduct/);
  expect(T.value([4, 1], [2, 1]).equals(x.mul(x.sub(1)))).toBe(true);
  expect(T.schurElement([0, 1]).isZero).toBe(false);
  expect(() => T.schurElement([4, 1])).toThrow(/rootProduct/);
});

it(
  'evaluates single classical cycles and a split D12 pair in a product with more than 400 million rows',
  { timeout: 30000 },
  () => {
    const W = new Coxeter(
      blockDiagonal(blockDiagonal(cartanmat('A', 19), cartanmat('B', 12)), cartanmat('D', 12)),
    );
    const u = P.variable('u'),
      z = P.variable('z');
    const H = new HeckeAlgebra(
      W,
      W.rank.map((i) => {
        if (i < 19) {
          return [x, -1] as const;
        }
        if (i === 19) {
          return [u, -1] as const;
        }
        if (i < 31) {
          return [y, -1] as const;
        }
        return [z, -1] as const;
      }),
    );
    const T = heckeCharacterTable(H);
    expect(T.factorSizes).toEqual([627, 1165, 599]);
    expect(T.size).toBe(627n * 1165n * 599n);
    const plus = [626, 1163, 522],
      minus = [626, 1163, 523];
    const first = [626, 1164, 597],
      second = [626, 1164, 598];
    expect(T.row(plus).label).toBe('(20),(12).,6+');
    expect(T.column(first).label).toBe('(20),.(12),(12)+');
    expect(T.column(first).word).toHaveLength(42);
    // The two linear factors contribute x^19 u y^11. In type D, the
    // restricted B character gives z^10(z-1) and the difference z^10(z+1).
    const base = x.pow(19).mul(u).mul(y.pow(11)).mul(z.pow(10));
    expect(T.value(plus, first).equals(base.mul(z))).toBe(true);
    expect(T.value(minus, first).equals(base.neg())).toBe(true);
    expect(T.value(plus, second).equals(base.neg())).toBe(true);
    expect(T.value(minus, second).equals(base.mul(z))).toBe(true);
  },
);
