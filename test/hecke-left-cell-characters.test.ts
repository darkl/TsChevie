import { expect, it } from 'vitest';
import { Coxeter, type Word } from '../src/coxeter/index.js';
import {
  heckeCharacterTable,
  MultivariateLaurentPolynomial as P,
  HeckeAlgebra,
  type KazhdanLusztigCellRepresentation,
} from '../src/hecke/index.js';
import { blockDiagonal } from '../src/algebra/Matrix.js';
import { representationCharacter } from '../src/hecke/representation/Character.js';
import { cellExample } from './hecke/CellExample.js';

/** Diagonal of left multiplication in the T basis, independent of C-prime coordinates. */
function regularTrace(H: HeckeAlgebra, words: readonly Word[], w: Word): P {
  const Tw = H.basis(w);
  let trace = P.of(0);
  for (const x of words) {
    trace = trace.add(Tw.mul(H.basis(x)).coefficient(x));
  }
  return trace;
}

/** Test the generator relations on matrices, including every off-diagonal entry. */
function relations(R: KazhdanLusztigCellRepresentation, braid: number): void {
  for (const [s, [a, b]] of R.algebra.parameters.entries()) {
    const square = R.matrix([s, s]);
    for (const [i, row] of R.generator(s).entries()) {
      for (const [j, entry] of row.entries()) {
        let expected = a.add(b).mul(entry);
        if (i === j) {
          expected = expected.sub(a.mul(b));
        }
        expect(square[i][j].equals(expected)).toBe(true);
      }
    }
  }
  const w = Array.from({ length: braid }, (_, i) => i % 2);
  expect(R.matrix(w)).toEqual(R.matrix(w.map((i) => 1 - i)));
}

for (const normalization of ['normalized', 'standard'] as const) {
  it(
    'checks all unequal B2 cells, relations and the regular trace in ' +
      normalization +
      ' coordinates',
    () => {
      const C = cellExample(new Coxeter('B', 2), [1, 2], normalization, 'u');
      const H = C.basis.algebra;
      const u = P.variable('u');
      let edge = u.add(u.pow(-1));
      if (normalization === 'standard') {
        edge = edge.mul(u.pow(2));
      }
      const M = C.leftCellRepresentation([1]);
      expect(M.cell).toEqual([[1], [0, 1]]);
      expect(M.generator(1)[0][1].equals(edge)).toBe(true);
      expect(M.generator(1)[1][0].isZero).toBe(true);
      const table = heckeCharacterTable(H);
      const ordinary = heckeCharacterTable(new HeckeAlgebra(H.group, 1));
      for (const convention of ['cprime', 'sign-dual'] as const) {
        const cells = C.leftCells.map((cell) => C.leftCellRepresentation(cell[0], convention));
        const degrees = table.rowLabels.map(() => 0n);
        for (const R of cells) {
          relations(R, 4);
          const chi = R.character(table);
          for (const [i, m] of chi.multiplicities.entries()) {
            degrees[i] += BigInt(m);
          }
          for (const [j, w] of table.classWords.entries()) {
            const reconstructed = chi.constituents.reduce(
              (sum, i) => sum.add(table.value(i, j)),
              P.of(0),
            );
            expect(reconstructed.equals(R.trace(w))).toBe(true);
            expect(reconstructed.equals(chi.values[j])).toBe(true);
          }
        }
        expect(degrees).toEqual(
          ordinary.rowLabels.map((_, i) => ordinary.value(i, 0).evaluate({}).toBigInt()),
        );
        for (const w of C.words) {
          const sum = cells.reduce((sum, R) => sum.add(R.trace(w)), P.of(0));
          expect(sum.equals(regularTrace(H, C.words, w))).toBe(true);
        }
      }
      expect(
        regularTrace(H, C.words, [0]).equals(H.parameters[0][0].add(H.parameters[0][1]).mul(4)),
      ).toBe(true);
      expect(H.T([0]).coefficient([]).isZero).toBe(true);
    },
  );
}

it('distinguishes pinned G2 cached character labels from the descent matrices by reflection traces', () => {
  const W = new Coxeter('G', 2);
  const C = cellExample(W, [1, 1]);
  // weylg2.jl:211–215 uses one-based root images, with cached rows [3,5,6] for [5,8].
  expect(
    W.wordtoperm([1])
      .slice(0, 2)
      .map((i) => i + 1),
  ).toEqual([5, 8]);
  const R = C.leftCellRepresentation([1]);
  const dual = C.leftCellRepresentation([1], 'sign-dual');
  const q = P.variable('v').pow(2);
  expect(R.character().constituents).toEqual([2, 4, 5]);
  expect(dual.character().constituents).toEqual([3, 4, 5]);
  expect(R.trace([1]).equals(q.mul(3).sub(2))).toBe(true);
  expect(dual.trace([1]).equals(q.mul(2).sub(3))).toBe(true);
  expect(dual.trace([0]).equals(q.mul(3).sub(2))).toBe(true);
  relations(dual, 6);
});

it('uses the selected G2 table for both root signs and certifies the full Laurent expansion', () => {
  const C = cellExample(new Coxeter('G', 2), [1, 2]);
  const v = P.variable('v');
  const R = C.leftCellRepresentation([1]);
  relations(R, 6);
  const plus = R.character();
  const minus = R.character(heckeCharacterTable(R.algebra, { rootProduct: v.pow(3).neg() }));
  expect(plus.table.value(4, 3).equals(v.pow(3).neg())).toBe(true);
  expect(minus.table.value(4, 3).equals(v.pow(3))).toBe(true);
  expect(plus.constituents).toEqual([4, 5]);
  expect(minus.constituents).toEqual([4, 5]);
  expect(minus.values).toEqual(plus.values);
  expect(() => R.character(heckeCharacterTable(R.algebra, { rootProduct: v }))).toThrow(
    /rootProduct/,
  );
  expect(R.character()).toBe(plus);
});

it('transports the weighted B2 generator frame without permuting the native rows', () => {
  const W = new Coxeter('B', 2);
  const A = cellExample(W, [1, 3]);
  const B = cellExample(new Coxeter([1, 0].map((i) => [1, 0].map((j) => W.cartan[i][j]))), [3, 1]);
  const flip = (word: Word): number[] => word.map((s) => 1 - s);
  for (const [w] of A.leftCells) {
    const first = A.leftCellRepresentation(w);
    const second = B.leftCellRepresentation(flip(w));
    // The longest element has two reduced words. Compare transported group elements.
    const key = (word: Word): number[] => second.algebra.group.wordtoperm(word);
    expect(second.cell.map(key)).toEqual(first.cell.map((w) => key(flip(w))));
    expect(second.generator(1)).toEqual(first.generator(0));
    expect(second.generator(0)).toEqual(first.generator(1));
    expect(second.character().multiplicities).toEqual(first.character().multiplicities);
    expect(second.character().values).toEqual(first.character().values);
  }
});

it('aligns product cells with the original interleaved class words and rightmost-fastest indices', () => {
  const W = new Coxeter([
    [2, 0, -1],
    [0, 2, 0],
    [-1, 0, 2],
  ]);
  const C = cellExample(W, [1, 3, 1]);
  const R = C.leftCellRepresentation([0, 1]);
  expect(R.dimension).toBe(2);
  const chi = R.character();
  expect(chi.constituents).toEqual([3]);
  expect(chi.table.row(3).label).toBe('21,2');
  expect(chi.table.column(5).word).toEqual([0, 2, 1]);
  expect(chi.values[5].equals(P.variable('v').pow(8).neg())).toBe(true);
  expect(C.leftCellRepresentation([0, 1], 'sign-dual').character().constituents).toEqual([2]);
});

it('accounts for a nonlinear first row in the componentwise scalar product and checks the generic lift', () => {
  // Exercise the decomposition independently of cell enumeration using a known
  // sum with multiplicities. The first row of D4 has degree three.
  const v = P.variable('v');
  const W = new Coxeter(blockDiagonal(new Coxeter('D', 4).cartan, new Coxeter('D', 2).cartan));
  const table = heckeCharacterTable(new HeckeAlgebra(W, v.pow(2)));
  expect(table.factorSizes).toEqual([13, 2, 2]);
  expect(table.value(0, 0).equals(3)).toBe(true);
  const positions = new Map(table.classWords.map((w, i) => [w.join(','), i]));
  const trace = (w: Word): P => {
    const j = positions.get(w.join(','));
    if (j === undefined) {
      throw new Error('Unknown product word');
    }
    return table
      .value([0, 0, 1], j)
      .mul(2)
      .add(table.value([1, 1, 0], j));
  };
  expect(representationCharacter(table, 'v', trace).constituents).toEqual([1, 1, 6]);
  // The perturbation is invisible at v=1. It must fail the Laurent certificate.
  expect(() => representationCharacter(table, 'v', (w) => trace(w).add(v.sub(1)))).toThrow(
    /expansion/,
  );
  expect(() => representationCharacter(table, 'v', (w) => trace(w).neg())).toThrow(
    /multiplicities/,
  );
});
