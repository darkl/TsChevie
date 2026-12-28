import { expect, it } from 'vitest';
import * as api from '../src/hecke/index.js';
import { Coxeter } from '../src/coxeter/Coxeter.js';
import { blockDiagonal } from '../src/algebra/Matrix.js';
import { MultivariateLaurentPolynomial as P } from '../src/algebra/MultivariateLaurentPolynomial.js';
import { asymptoticReference } from './fixtures/AsymptoticReference.ts';
const v = P.variable('v');
function cells(
  W: Coxeter,
  weights: readonly number[],
  normalized: boolean = false,
  variable: string = 'v',
) {
  const q = P.variable(variable);
  const H = new api.HeckeAlgebra(
    W,
    weights.map((d) =>
      normalized ? ([q.pow(d), q.pow(-d).neg()] as const) : ([q.pow(2 * d), P.of(-1)] as const),
    ),
  );
  return new api.KazhdanLusztigCells(
    new api.KazhdanLusztigBasis(H, weights, {
      normalization: normalized ? 'normalized' : 'standard',
      variable,
    }),
  );
}
it.each(['A2', 'A3', 'G2'] as const)(
  'matches all %s pinned Alvis constants and independently derived a-values',
  (name) => {
    const ref = asymptoticReference(name);
    expect(ref.sourceRevision).toBe('a0a6890387c924be4e12cf6857c9ede87456be10');
    const J = new api.AsymptoticHeckeAlgebra(
      cells(
        ref.W,
        ref.W.rank.map(() => 1),
      ),
    );
    for (let x = 0; x < ref.words.length; x++) {
      const word = ref.words[x];
      expect(J.a(word)).toBe(ref.a[x]);
      const bx = J.basis(word);
      expect(J.one.mul(bx).equals(bx)).toBe(true);
      expect(bx.mul(J.one).equals(bx)).toBe(true);
      for (let y = 0; y < ref.words.length; y++) {
        const actual = J.structureConstants(word, ref.words[y])
          .map((t) => [ref.position(t.word), t.coefficient] as const)
          .sort(([a], [b]) => a - b);
        expect(actual).toEqual(ref.alvis(x, y));
      }
    }
    if (name !== 'A3') {
      for (const x of J.words) {
        for (const y of J.words) {
          for (const z of J.words) {
            const a = J.basis(x),
              b = J.basis(y),
              c = J.basis(z);
            expect(
              a
                .mul(b)
                .mul(c)
                .equals(a.mul(b.mul(c))),
            ).toBe(true);
          }
        }
      }
    }
  },
  30000,
);
it('fixes the C-prime leading sign and the distinction between t_identity and the unit', () => {
  const C = cells(new Coxeter('A', 1), [1]),
    J = new api.AsymptoticHeckeAlgebra(C);
  expect(J.a([])).toBe(0);
  expect(J.a([0])).toBe(1);
  expect(
    J.basis([0])
      .mul(J.basis([0]))
      .equals(J.basis([0])),
  ).toBe(true);
  expect(J.basis([]).mul(J.basis([0])).isZero).toBe(true);
  expect(J.one.equals(J.basis([]).add(J.basis([0])))).toBe(true);
  expect(
    C.basis
      .coordinates(C.basis.basis([0], 'c').mul(C.basis.basis([0], 'c')), 'c')[0]
      .coefficient.toString(),
  ).toBe('-v - v^-1');
});
it('retains normalized generators, a scaled variable and independently scaled product factors', () => {
  const A = new Coxeter('A', 2),
    J = new api.AsymptoticHeckeAlgebra(cells(A, [3, 3], true, 'u'));
  expect(J.a([0, 1])).toBe(3);
  expect(
    J.basis([0])
      .mul(J.basis([0, 1]))
      .equals(J.basis([0, 1])),
  ).toBe(true);
  const W = new Coxeter(blockDiagonal(new Coxeter('A', 1).cartan, A.cartan));
  const K = new api.AsymptoticHeckeAlgebra(cells(W, [2, 3, 3]));
  expect(K.a([0, 1, 2])).toBe(5);
  expect(
    K.basis([0, 1])
      .mul(K.basis([0, 1, 2]))
      .equals(K.basis([0, 1, 2])),
  ).toBe(true);
  const block = K.cell([0, 1]);
  expect(block.a).toBe(5);
  expect(block.words.length).toBe(4);
  expect(block.one.mul(block.one).equals(block.one)).toBe(true);
  for (const w of block.words) {
    expect(block.one.mul(K.basis(w)).equals(K.basis(w))).toBe(true);
  }
});
it('keeps the unit group and rejects unsupported weights, parents and finite product budgets', () => {
  const U = new api.AsymptoticHeckeAlgebra(cells(new Coxeter('A', 0), []));
  expect(U.one.coefficient([])).toBe(1n);
  expect(U.one.mul(3).coefficient([])).toBe(3n);
  expect(() => new api.AsymptoticHeckeAlgebra(cells(new Coxeter('B', 2), [1, 2]))).toThrow(
    /equal.*component/i,
  );
  const C = cells(new Coxeter('A', 2), [1, 1]);
  expect(() => new api.AsymptoticHeckeAlgebra(C, { maximumProducts: 35 })).toThrow(
    /maximumProducts/,
  );
  const J = new api.AsymptoticHeckeAlgebra(C),
    K = new api.AsymptoticHeckeAlgebra(C);
  expect(() => J.one.add(K.one)).toThrow(/same parent/);
  expect(() => J.element([{ word: [0], coefficient: 0.5 }])).toThrow(/integer/i);
  expect(J.basis([0, 0]).equals(J.basis([]))).toBe(true);
});
it('matches the pinned native G2 a/A invariants and both virtual-character vectors', async () => {
  const W = new Coxeter('G', 2),
    B = cells(W, [1, 1]).basis;
  const X = await api.heckeCharacterAsymptotics(B);
  const rows = [...X.ordinary.rows()].map((r) => X.row(r.index));
  expect(rows.map((r) => r.a)).toEqual([0, 6, 1, 1, 1, 1]);
  expect(rows.map((r) => r.A)).toEqual([0, 6, 5, 5, 5, 5]);
  const a = await X.lusztigaw([0]),
    A = await X.lusztigAw([0]);
  expect([...a.entries()].map((r) => r.coefficient)).toEqual([0n, 0n, 1n, 0n, 1n, 1n]);
  expect([...A.entries()].map((r) => r.coefficient)).toEqual([0n, 0n, 0n, 1n, 1n, 1n]);
  const Y = await api.heckeCharacterAsymptotics(cells(W, [2, 2], true, 'u').basis);
  expect(Y.row(4).a).toBe(2);
  expect(Y.row(4).A).toBe(10);
  expect([...(await Y.lusztigaw([0])).entries()].map((r) => r.coefficient)).toEqual(
    [...a.entries()].map((r) => r.coefficient),
  );
});

it('computes unequal B2 Schur endpoints without asserting an unequal based-ring theorem', async () => {
  const X = await api.heckeCharacterAsymptotics(cells(new Coxeter('B', 2), [1, 2]).basis);
  expect([...X.ordinary.rows()].map((r) => r.label)).toEqual(['11.', '1.1', '.11', '2.', '.2']);
  // Endpoints of the five independent generalized-hook polynomials at Q=v^2,q=v^4.
  expect([...X.ordinary.rows()].map((r) => X.row(r.index).a)).toEqual([3, 2, 6, 0, 1]);
  expect([...X.ordinary.rows()].map((r) => X.row(r.index).A)).toEqual([5, 4, 6, 0, 3]);
  await expect(X.lusztigaw([0])).rejects.toThrow(/equal.*component/i);
});
it('retains both split D labels, Schur tensor endpoints and the rank-zero vectors', async () => {
  const D = new Coxeter('D', 4),
    X = await api.heckeCharacterAsymptotics(cells(D, [1, 1, 1, 1]).basis);
  const i = X.ordinary.rowIndex({ family: 'D', bipartition: [[2], [2]], degeneracy: 0 });
  const j = X.ordinary.rowIndex({ family: 'D', bipartition: [[2], [2]], degeneracy: 1 });
  expect(i === j).toBe(false);
  for (const k of [i, j]) {
    expect([X.row(k).a, X.row(k).A]).toEqual([2, 6]);
  }
  const W = new Coxeter(blockDiagonal(D.cartan, new Coxeter('A', 1).cartan));
  const B = new api.KazhdanLusztigBasis(
    new api.HeckeAlgebra(W, [
      [v.pow(2), -1],
      [v.pow(2), -1],
      [v.pow(2), -1],
      [v.pow(2), -1],
      [v.pow(4), -1],
    ]),
    [1, 1, 1, 1, 2],
  );
  const Y = await api.heckeCharacterAsymptotics(B);
  expect([Y.row([i, 0]).a, Y.row([i, 0]).A]).toEqual([4, 8]);
  const U = await api.heckeCharacterAsymptotics(cells(new Coxeter('A', 0), []).basis);
  expect([U.row(0).a, U.row(0).A]).toEqual([0, 0]);
  expect((await U.lusztigaw([])).coefficient(0)).toBe(1n);
  expect((await U.lusztigAw([])).coefficient(0)).toBe(1n);
});
it('selects character coefficients beyond safe numeric indices without enumerating a Weyl group', async () => {
  const W = new Coxeter(
    Array.from({ length: 60 }, (_, i) => Array.from({ length: 60 }, (_, j) => (i === j ? 2 : 0))),
  );
  const B = new api.KazhdanLusztigBasis(
    new api.HeckeAlgebra(W, v.pow(2)),
    W.rank.map(() => 1),
  );
  const X = await api.heckeCharacterAsymptotics(B),
    index = 2n ** 59n - 2n;
  expect(X.ordinary.size).toBe(2n ** 60n);
  expect([X.row(index).a, X.row(index).A]).toEqual([2, 2]);
  const V = await X.lusztigaw([0, 59]);
  expect(V.coefficient(index)).toBe(1n);
});

it('transports exact based-ring coefficients and unequal Schur labels through reordered frames', async () => {
  const ref = asymptoticReference('G2'),
    order = [1, 0];
  const W = new Coxeter(order.map((i) => order.map((j) => ref.W.cartan[i][j])));
  const J = new api.AsymptoticHeckeAlgebra(cells(W, [2, 2], true, 'u'));
  const move = (word: readonly number[]) => word.map((s) => order.indexOf(s));
  for (let x = 0; x < ref.words.length; x++) {
    expect(J.a(move(ref.words[x]))).toBe(2 * ref.a[x]);
    for (let y = 0; y < ref.words.length; y++) {
      const expected = J.element(
        ref.alvis(x, y).map(([z, coefficient]) => ({ word: move(ref.words[z]), coefficient })),
      );
      expect(
        J.basis(move(ref.words[x]))
          .mul(J.basis(move(ref.words[y])))
          .equals(expected),
      ).toBe(true);
    }
  }
  const B = new Coxeter('B', 2),
    G = new Coxeter(order.map((i) => order.map((j) => B.cartan[i][j])));
  const X = await api.heckeCharacterAsymptotics(cells(G, [2, 1]).basis);
  expect([...X.ordinary.rows()].map((r) => X.row(r.index).a)).toEqual([3, 2, 6, 0, 1]);
  expect([...X.ordinary.rows()].map((r) => X.row(r.index).A)).toEqual([5, 4, 6, 0, 3]);
});
