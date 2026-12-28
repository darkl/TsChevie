import { expect, it } from 'vitest';
import { Coxeter } from '../src/coxeter/index.js';
import {
  HeckeAlgebra,
  heckeCharacterTable,
  MultivariateLaurentPolynomial as P,
  schurElements,
} from '../src/hecke/index.js';
import { blockDiagonal } from '../src/algebra/Matrix.js';

// GAP Cartesian order and the Kronecker rule in pinned Chevie.jl Chars.jl
// 1180–1193. These small ordinary Weyl values follow directly from S3 and C2.
it('aligns ordinary A2 times A1 in the pinned rightmost-fastest order', () => {
  const W = new Coxeter(blockDiagonal(new Coxeter('A', 2).cartan, [[2]]));
  const T = heckeCharacterTable(new HeckeAlgebra(W, 1));
  expect(T.rowLabels).toEqual(['111,11', '111,2', '21,11', '21,2', '3,11', '3,2']);
  expect(T.classWords).toEqual([[], [2], [0], [0, 2], [0, 1], [0, 1, 2]]);
  expect(T.classSizes).toEqual([1n, 1n, 3n, 3n, 2n, 2n]);
  expect(T.centralizers).toEqual([12n, 12n, 4n, 4n, 6n, 6n]);
  expect(T.values.map((row) => row.map((v) => Number(v.evaluate({}).toBigInt())))).toEqual([
    [1, -1, -1, 1, 1, -1],
    [1, 1, -1, -1, 1, 1],
    [2, -2, 0, 0, -1, 1],
    [2, 2, 0, 0, -1, -1],
    [1, -1, 1, -1, 1, -1],
    [1, 1, 1, 1, 1, 1],
  ]);
});

it('recovers product degrees, the class equation, and row and column orthogonality', () => {
  const W = new Coxeter(blockDiagonal(new Coxeter('B', 2).cartan, new Coxeter('G', 2).cartan));
  const T = heckeCharacterTable(new HeckeAlgebra(W, 1));
  expect(T.order).toBe(96n);
  const rows = T.values.map((r) => r.map((v) => v.evaluate({}).toBigInt()));
  expect(rows.map((row) => row[0])).toEqual(
    [1n, 2n, 1n, 1n, 1n].flatMap((d) => [d, d, d, d, 2n * d, 2n * d]),
  );
  expect(rows.reduce((s, r) => s + r[0] ** 2n, 0n)).toBe(T.order);
  expect(T.classSizes.reduce((s, n) => s + n, 0n)).toBe(T.order);
  for (const [i, row] of rows.entries()) {
    expect(T.schurElement(i).mul(row[0]).equals(T.order)).toBe(true);
    expect(T.classSizes[i] * T.centralizers[i]).toBe(T.order);
    for (let j = 0; j < rows.length; j++) {
      expect(row.reduce((s, c, k) => s + c * rows[j][k] * T.classSizes[k], 0n)).toBe(
        i === j ? T.order : 0n,
      );
      expect(rows.reduce((s, r) => s + r[i] * r[j], 0n)).toBe(i === j ? T.centralizers[i] : 0n);
    }
  }
});

it('recovers the product identity-coefficient trace over two independent indeterminates', () => {
  const x = P.variable('x'),
    y = P.variable('y');
  const W = new Coxeter(blockDiagonal(new Coxeter('A', 2).cartan, [[2]]));
  const T = heckeCharacterTable(
    new HeckeAlgebra(W, [
      [x, -1],
      [x, -1],
      [y, -1],
    ]),
  );
  // The fake degrees of S3 are x^3, x + x^2, 1, those of C2 are y, 1.
  // Clearing the Poincare denominator gives a polynomial test for each row
  // and for every column of the standard trace.
  const weights = [x.pow(3), x.add(x.pow(2)), P.of(1)].flatMap((p) => [p.mul(y), p]);
  const denominator = x.add(1).mul(x.pow(2).add(x).add(1)).mul(y.add(1));
  for (const [i, s] of T.schurElements.entries()) {
    expect(s.mul(weights[i]).equals(denominator)).toBe(true);
    const trace = weights.reduce((sum, w, j) => sum.add(w.mul(T.value(j, i))), P.of(0));
    expect(trace.equals(i === 0 ? denominator : 0)).toBe(true);
  }
});

it('retains independent G2 root products for both characters and standard-trace Schurs', () => {
  const x = P.variable('x'),
    y = P.variable('y'),
    r = x.mul(y);
  const G = new Coxeter('G', 2);
  const W = new Coxeter(blockDiagonal(G.cartan, G.cartan));
  const pair = [
    [x.pow(2), -1],
    [y.pow(2), -1],
  ] as const;
  const H = new HeckeAlgebra(W, [...pair, ...pair]);
  const options = { rootProduct: r, factors: [{}, { rootProduct: r.neg() }] };
  const T = heckeCharacterTable(H, options);
  const a = x.pow(2),
    b = y.pow(2),
    u = a.mul(b);
  const expected = (root: P) => u.pow(-1).mul(2).mul(u.add(1).add(root)).mul(a.add(b).sub(root));
  expect(T.value([4, 4], [3, 3]).equals(u.neg())).toBe(true);
  expect(T.value([4, 5], [3, 3]).equals(u)).toBe(true);
  expect(T.schurElement([4, 4]).equals(expected(r).mul(expected(r.neg())))).toBe(true);
  expect(schurElements(H, options)[4 * 6 + 5].equals(expected(r).pow(2))).toBe(true);
  const invalid = heckeCharacterTable(H, { factors: [{}, { rootProduct: x }] });
  expect(() => invalid.value([4, 4], [3, 3])).toThrow(/rootProduct/);
  expect(() => invalid.schurElement([4, 4])).toThrow(/rootProduct/);
  expect(invalid.schurElement([0, 0]).isZero).toBe(false);
});

it('retains polynomial traces when one component has zero roots or a nonmonomial parameter', () => {
  const x = P.variable('x');
  const T = heckeCharacterTable(
    new HeckeAlgebra(new Coxeter('D', 2), [
      [0, 0],
      [x.add(1), -1],
    ]),
  );
  expect(T.value(3, 3).isZero).toBe(true);
  expect(T.value(3, 1).equals(x.add(1))).toBe(true);
  expect(() => T.schurElement(3)).toThrow(/Laurent-monomial/);
  expect(() => T.schurElements).toThrow(/Laurent-monomial/);
  expect(T.values[3][1].equals(x.add(1))).toBe(true);
});
