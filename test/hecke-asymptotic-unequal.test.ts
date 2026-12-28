import { expect, it } from 'vitest';
import { blockDiagonal } from '../src/algebra/Matrix.js';
import { dihedralCharactersReference } from './fixtures/DihedralCharactersReference.ts';
import { Coxeter } from '../src/coxeter/Coxeter.js';
import { HeckeAlgebra } from '../src/hecke/HeckeAlgebra.js';
import { MultivariateLaurentPolynomial as P } from '../src/algebra/MultivariateLaurentPolynomial.js';
import {
  KazhdanLusztigBasis,
  AsymptoticHeckeAlgebra,
  heckeCharacterAsymptotics,
} from '../src/hecke/asymptotic/index.js';
import { KazhdanLusztigCells } from '../src/hecke/cells/KazhdanLusztigCells.js';
import { dihedralChamberReference } from './fixtures/DihedralAsymptoticReference.ts';
import { asymptoticReference } from './fixtures/AsymptoticReference.ts';

function cells(
  W: Coxeter,
  weights: readonly number[],
  normalized: boolean = false,
  variable: string = 'v',
): KazhdanLusztigCells {
  const v = P.variable(variable);
  return new KazhdanLusztigCells(
    new KazhdanLusztigBasis(
      new HeckeAlgebra(
        W,
        weights.map((d) =>
          normalized ? ([v.pow(d), v.pow(-d).neg()] as const) : ([v.pow(2 * d), P.of(-1)] as const),
        ),
      ),
      weights,
      { normalization: normalized ? 'normalized' : 'standard', variable },
    ),
  );
}
const cases = [
  ['B2', 'equal', [1, 1]],
  ['B2', 'one-two', [1, 2]],
  ['B2', 'two-one', [2, 1]],
  ['B2', 'one-three', [1, 3]],
  ['G2', 'one-two', [1, 2]],
  ['G2', 'two-one', [2, 1]],
  ['G2', 'one-three', [1, 3]],
  ['G2', 'three-one', [3, 1]],
] as const;
it.each(cases)(
  'matches every pinned %s %s weighted leading product',
  (family, chamber, weights) => {
    const ref = asymptoticReference(family, chamber);
    const C = cells(ref.W, weights),
      J = new AsymptoticHeckeAlgebra(C);
    for (let x = 0; x < ref.words.length; x++) {
      const w = ref.words[x],
        b = J.basis(w);
      expect(J.a(w)).toBe(ref.a[x]);
      expect(J.one.mul(b).equals(b)).toBe(true);
      expect(b.mul(J.one).equals(b)).toBe(true);
      for (let y = 0; y < ref.words.length; y++) {
        expect(
          J.structureConstants(w, ref.words[y]).map((t) => [ref.position(t.word), t.coefficient]),
        ).toEqual(ref.leading(x, y));
      }
    }
    for (const part of C.twoSidedCells) {
      const block = J.cell(part[0]);
      expect(block.one.mul(block.one).equals(block.one)).toBe(true);
      for (const w of J.words) {
        const b = J.basis(w),
          target = part.includes(w) ? b : J.zero;
        expect(block.one.mul(b).equals(target)).toBe(true);
        expect(b.mul(block.one).equals(target)).toBe(true);
      }
    }
  },
  30000,
);
it('uses the signed distinguished coefficient rather than assuming a positive cell unit', () => {
  for (const family of ['B', 'G'] as const) {
    const m = family === 'B' ? 4 : 6;
    const J = new AsymptoticHeckeAlgebra(cells(new Coxeter(family, 2), [2, 1]));
    const d = Array.from({ length: m - 1 }, (_, i) => i % 2);
    const sign = m === 4 ? -1n : 1n;
    expect(J.one.coefficient(d)).toBe(sign);
    expect(J.basis(d).mul(J.basis(d)).equals(J.basis(d).scale(sign))).toBe(true);
    expect(J.cell(d).one.equals(J.basis(d).scale(sign))).toBe(true);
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
});
it('keeps noncertified connected unequal components outside the J and named-vector domain', async () => {
  const C = cells(new Coxeter('B', 3), [1, 2, 2]);
  expect(() => new AsymptoticHeckeAlgebra(C)).toThrow(/certified|equal.*component/i);
  const X = await heckeCharacterAsymptotics(C.basis);
  expect(Number.isInteger(X.row(0).a)).toBe(true);
  await expect(X.lusztigaw([0])).rejects.toThrow(/certified|equal.*component/i);
});

it.each([
  ['B', 0],
  ['B', 1],
  ['G', 0],
  ['G', 1],
] as const)(
  'certifies the entire strict %s chamber with large generator %i symbolically',
  (family, large) => {
    const ref = dihedralChamberReference(family, large);
    expect(ref.sourceRevision).toBe('a0a6890387c924be4e12cf6857c9ede87456be10');
    // Both u=v^2,d=v^3 and u=v^100,d=v test the implementation; the
    // reference leading vertices are proved before ANY substitution.
    for (const [base, difference] of [
      [2, 3],
      [100, 1],
    ] as const) {
      const weights = [base, base];
      weights[large] += difference;
      const C = cells(new Coxeter(family, 2), weights),
        J = new AsymptoticHeckeAlgebra(C);
      for (let x = 0; x < ref.words.length; x++) {
        const w = ref.words[x],
          degree = ref.a[x];
        expect(J.a(w)).toBe(degree[0] * base + degree[1] * difference);
        for (let y = 0; y < ref.words.length; y++) {
          expect(
            C.basis
              .normalizedCoefficient(ref.words[y], w)
              .equals(ref.evaluate(ref.cp[x].get(y) ?? P.of(0), base, difference)),
          ).toBe(true);
          const expected = J.element(
            ref.leading(x, y).map(([z, coefficient]) => ({ word: ref.words[z], coefficient })),
          );
          expect(J.basis(w).mul(J.basis(ref.words[y])).equals(expected)).toBe(true);
        }
      }
      expect(
        J.one.equals(
          J.element(
            ref.distinguished.map(([i, coefficient]) => ({ word: ref.words[i], coefficient })),
          ),
        ),
      ).toBe(true);
    }
  },
  30000,
);

it.each(cases)(
  'matches ordered %s %s a/A and every weighted virtual vector',
  async (name, _, weights) => {
    const family = name === 'B2' ? 'B' : 'G',
      W = new Coxeter(family, 2);
    for (const normalized of [false, true]) {
      const C = cells(W, weights, normalized, 'u');
      const ref = dihedralCharactersReference(family, weights, C.words, normalized, 'u');
      const X = await heckeCharacterAsymptotics(C.basis);
      expect([...X.ordinary.rows()].map((r) => r.label)).toEqual(ref.rows.map((r) => r.label));
      for (const [i, expected] of ref.rows.entries()) {
        const actual = X.row(i);
        expect([actual.a, actual.A]).toEqual([expected.a, expected.A]);
        expect(actual.leadingSchurCoefficient.equals(expected.initial)).toBe(true);
        if (weights[0] !== weights[1]) {
          const [a, b] = weights,
            m = C.words.length / 2,
            total = (m / 2) * (a + b);
          const mixed = (negative: number, positive: number): number =>
            negative + (m / 2 - 1) * Math.max(0, negative - positive);
          const native =
            name === 'B2'
              ? [mixed(b, a), Math.max(a, b), total, 0, mixed(a, b)]
              : [0, total, mixed(a, b), mixed(b, a), Math.max(a, b), Math.max(a, b)];
          expect(actual.a).toBe(native[i]);
          expect(
            actual.leadingSchurCoefficient.equals(
              expected.dimension === 2 && name === 'G2' ? 2 : 1,
            ),
          ).toBe(true);
        }
      }
      const dual = name === 'B2' ? [4, 1, 3, 2, 0] : [1, 0, 3, 2, 4, 5];
      const total = (C.words.length / 4) * (weights[0] + weights[1]);
      for (const [i, j] of dual.entries()) {
        expect(X.row(i).A).toBe(total - X.row(j).a);
      }
      for (const w of C.words) {
        const aw = await X.lusztigaw(w),
          Aw = await X.lusztigAw(w);
        for (const [i, j] of dual.entries()) {
          expect(Aw.coefficient(i)).toBe(aw.coefficient(j));
        }
        for (const kind of ['a', 'A'] as const) {
          const actual = kind === 'a' ? await X.lusztigaw(w) : await X.lusztigAw(w);
          expect([...actual.entries()].map((r) => r.coefficient)).toEqual(ref.vector(w, kind));
        }
      }
    }
  },
  30000,
);
it('keeps the native G2 cubic-root preference and signed weighted vectors explicit', async () => {
  for (const [weights, normalized, expected] of [
    [[1, 2], false, [-1n, 1n]],
    [[1, 2], true, [1n, -1n]],
    [[1, 3], false, [1n, -1n]],
    [[3, 1], false, [1n, -1n]],
  ] as const) {
    const X = await heckeCharacterAsymptotics(
      cells(new Coxeter('G', 2), weights, normalized).basis,
    );
    const big = weights[0] > weights[1] ? 0 : 1,
      w = [big, 1 - big, big];
    const vector = await X.lusztigaw(w);
    expect([vector.coefficient(4), vector.coefficient(5)]).toEqual(expected);
  }
});
it('tensors signed unequal cell units with independent equal-weight factors', () => {
  const B = new AsymptoticHeckeAlgebra(cells(new Coxeter('B', 2), [2, 1]));
  const A = new AsymptoticHeckeAlgebra(cells(new Coxeter('A', 1), [4]));
  const W = new Coxeter(
    blockDiagonal(B.cells.basis.algebra.group.cartan, A.cells.basis.algebra.group.cartan),
  );
  const J = new AsymptoticHeckeAlgebra(cells(W, [2, 1, 4]));
  const expectedUnit = J.element(
    B.one.terms.flatMap((b) =>
      A.one.terms.map((a) => ({
        word: [...b.word, ...a.word.map(() => 2)],
        coefficient: b.coefficient * a.coefficient,
      })),
    ),
  );
  expect(J.one.equals(expectedUnit)).toBe(true);
  for (const x of J.words) {
    const bx = x.filter((s) => s < 2),
      ax = x.filter((s) => s === 2).map(() => 0);
    expect(J.a(x)).toBe(B.a(bx) + A.a(ax));
    for (const y of J.words) {
      const by = y.filter((s) => s < 2),
        ay = y.filter((s) => s === 2).map(() => 0);
      const expected = J.element(
        B.structureConstants(bx, by).flatMap((b) =>
          A.structureConstants(ax, ay).map((a) => ({
            word: [...b.word, ...a.word.map(() => 2)],
            coefficient: b.coefficient * a.coefficient,
          })),
        ),
      );
      expect(J.basis(x).mul(J.basis(y)).equals(expected)).toBe(true);
    }
  }
}, 30000);
it('transports unequal chambers and tensors native vectors through interleaved frames', async () => {
  const B = new Coxeter('B', 2),
    G = new Coxeter('G', 2);
  const matrix = blockDiagonal(B.cartan, G.cartan),
    order = [0, 2, 1, 3];
  const W = new Coxeter(order.map((i) => order.map((j) => matrix[i][j])));
  const X = await heckeCharacterAsymptotics(cells(W, [2, 1, 1, 3]).basis);
  const Y = await heckeCharacterAsymptotics(cells(B, [2, 1]).basis);
  const Z = await heckeCharacterAsymptotics(cells(G, [1, 3]).basis);
  const b = [0, 1, 0],
    g = [1, 0, 1];
  for (const kind of ['a', 'A'] as const) {
    const full =
      kind === 'a' ? await X.lusztigaw([0, 2, 0, 3, 1, 3]) : await X.lusztigAw([0, 2, 0, 3, 1, 3]);
    const left = kind === 'a' ? await Y.lusztigaw(b) : await Y.lusztigAw(b);
    const right = kind === 'a' ? await Z.lusztigaw(g) : await Z.lusztigAw(g);
    for (const r of Y.ordinary.rows()) {
      for (const s of Z.ordinary.rows()) {
        expect(full.coefficient([r.index, s.index])).toBe(
          left.coefficient(r.index) * right.coefficient(s.index),
        );
        expect(X.row([r.index, s.index]).a).toBe(Y.row(r.index).a + Z.row(s.index).a);
        expect(X.row([r.index, s.index]).A).toBe(Y.row(r.index).A + Z.row(s.index).A);
      }
    }
  }
  const order2 = [1, 0],
    V = new Coxeter(order2.map((i) => order2.map((j) => G.cartan[i][j])));
  const T = await heckeCharacterAsymptotics(cells(V, [3, 1], true).basis);
  const U = await heckeCharacterAsymptotics(cells(G, [1, 3], true).basis);
  for (const kind of ['a', 'A'] as const) {
    const a = kind === 'a' ? await T.lusztigaw([0, 1, 0]) : await T.lusztigAw([0, 1, 0]);
    const b = kind === 'a' ? await U.lusztigaw([1, 0, 1]) : await U.lusztigAw([1, 0, 1]);
    expect([...a.entries()].map((r) => r.coefficient)).toEqual(
      [...b.entries()].map((r) => r.coefficient),
    );
  }
});
