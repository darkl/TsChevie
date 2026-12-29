import { expect, it } from 'vitest';
import { Coxeter } from '../src/coxeter/Coxeter.js';
import { HeckeAlgebra } from '../src/hecke/HeckeAlgebra.js';
import { MultivariateLaurentPolynomial as P } from '../src/algebra/MultivariateLaurentPolynomial.js';
import { KazhdanLusztigBasis, AsymptoticHeckeAlgebra } from '../src/hecke/asymptotic/index.js';
import { KazhdanLusztigCells } from '../src/hecke/cells/KazhdanLusztigCells.js';
import { asymptoticReference } from './fixtures/AsymptoticReference.ts';
const v = P.variable('v');
function cells(
  family: 'A' | 'B' | 'G' | 'F',
  rank: number,
  weights: readonly number[],
): KazhdanLusztigCells {
  return new KazhdanLusztigCells(
    new KazhdanLusztigBasis(
      new HeckeAlgebra(
        new Coxeter(family, rank),
        weights.map((d) => [v.pow(2 * d), -1] as const),
      ),
      weights,
    ),
  );
}
it('derives every a-value and signed unit without spending the multiplication budget', () => {
  for (const [family, chamber, weights] of [
    ['B2', 'one-two', [1, 2]],
    ['G2', 'two-one', [2, 1]],
  ] as const) {
    const ref = asymptoticReference(family, chamber);
    const J = new AsymptoticHeckeAlgebra(cells(family === 'B2' ? 'B' : 'G', 2, weights), {
      maximumProducts: 0,
    });
    for (const [i, w] of ref.words.entries()) {
      expect(J.a(w)).toBe(ref.a[i]);
    }
    expect(J.one.isZero).toBe(false);
    expect(J.cell([0]).a).toBe(weights[0]);
    expect(J.structureConstants([], [0])).toEqual([]);
    expect(() => J.structureConstants([0], [0])).toThrow(/maximumProducts/);
  }
});
it('charges distinct computed products, reuses cached entries and skips separate blocks', () => {
  const J = new AsymptoticHeckeAlgebra(cells('B', 2, [1, 2]), { maximumProducts: 1 });
  const cached = J.structureConstants([0], [0]);
  expect(cached).toEqual([{ word: [0], coefficient: 1n }]);
  expect(J.structureConstants([0, 0, 0], [0])).toBe(cached);
  expect(J.structureConstants([0], [1])).toEqual([]);
  expect(() => J.structureConstants([1], [1])).toThrow(/maximumProducts/);
  expect(J.one.coefficient([1, 0, 1])).toBe(-1n);
  expect(J.structureConstants([0], [0])).toBe(cached);
});
it('skips P8 zeros within a block and distinguishes the two signed projections', () => {
  const C = cells('A', 2, [1, 1]);
  const J = new AsymptoticHeckeAlgebra(C, { maximumProducts: 2 });
  expect(C.cellIndex('two-sided', [0])).toBe(C.cellIndex('two-sided', [1]));
  expect(J.structureConstants([0], [1])).toEqual([]);
  const word = [0, 1];
  expect(J.structureConstants(word, [0])).toEqual([]);
  expect(J.structureConstants([1], word)).toEqual([]);
  expect(J.structureConstants([0], word)).toEqual([{ word, coefficient: 1n }]);
  expect(J.structureConstants(word, [1])).toEqual([{ word, coefficient: 1n }]);
  expect(() => J.structureConstants([1, 0], word)).toThrow(/maximumProducts/);
});
it('restricts the existing weighted cell engine with explicit ordered generator embeddings', () => {
  const C = cells('F', 4, [1, 1, 2, 2]),
    local = C.parabolic([2, 1]);
  expect(local.generators).toEqual([2, 1]);
  expect(local.cells.basis.weights).toEqual([2, 1]);
  expect(local.cells.words.length).toBe(8);
  expect(C.parabolic([2, 1])).toBe(local);
  const J = new AsymptoticHeckeAlgebra(C);
  for (const [i, word] of local.cells.words.entries()) {
    expect(local.cells.wordIndex(word)).toBe(i);
    const ambient = word.map((s) => local.generators[s]);
    expect(C.words[C.wordIndex(ambient)]).toEqual(J.words[J.wordIndex(ambient)]);
  }
  expect(C.wordIndex([2, 2, 1])).toBe(C.wordIndex([1]));
  expect(() => C.wordIndex([4])).toThrow();
  expect(C.parabolic([]).cells.words).toEqual([[]]);
  expect(() => C.parabolic([1, 1])).toThrow(/distinct/);
  expect(() => C.parabolic([4])).toThrow(/generator/);
  const holes = Array<number>(2);
  holes[0] = 1;
  expect(() => C.parabolic(holes)).toThrow(/Require valid simple-generator indices/);
});
it('computes actual small-support F4 leading products through the public facade with a tiny budget', () => {
  const C = cells('F', 4, [1, 1, 2, 2]),
    J = new AsymptoticHeckeAlgebra(C, { maximumProducts: 1 });
  expect(J.words.length).toBe(1152);
  expect(J.a([2, 1, 2])).toBe(3);
  expect(J.structureConstants([2, 1, 2], [2, 1, 2])).toEqual([
    { word: [2, 1, 2], coefficient: -1n },
  ]);
  expect(J.structureConstants([1], [2])).toEqual([]);
  expect(() => J.structureConstants([1], [1])).toThrow(/maximumProducts/);
}, 10000);
