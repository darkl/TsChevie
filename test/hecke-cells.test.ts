import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import type { KazhdanLusztigCellSide } from '../src/hecke/index.js';
import { cellExample as example } from './hecke/CellExample.js';

const sides: readonly KazhdanLusztigCellSide[] = ['left', 'right', 'two-sided'];

it('fixes the left/right convention and preorder direction on A2', () => {
  const cells = example(new api.Coxeter('A', 2), [1, 1]);
  expect(cells.leftCells).toHaveLength(4);
  expect(cells.rightCells).toHaveLength(4);
  expect(cells.twoSidedCells).toHaveLength(3);
  const key = (word: readonly number[]): string =>
    cells.basis.algebra.group.wordtoperm(word).join(',');
  expect(new Set(cells.cell('left', [0]).map(key))).toEqual(new Set([[0], [1, 0]].map(key)));
  expect(new Set(cells.cell('right', [0]).map(key))).toEqual(new Set([[0], [0, 1]].map(key)));
  expect(cells.precedes('left', [0], [])).toBe(true);
  expect(cells.precedes('left', [], [0])).toBe(false);
  expect(cells.precedes('left', [0], [1])).toBe(false);
  expect(cells.precedes('two-sided', [0], [1])).toBe(true);
  for (const side of sides) {
    for (const word of cells.words) {
      expect(cells.precedes(side, word, word)).toBe(true);
      expect(cells.precedes(side, word, [])).toBe(true);
      expect(cells.precedes(side, [0, 1, 0], word)).toBe(true);
    }
  }
});

it('retains the ten A3 left cells and their tableau-shape sizes', () => {
  const cells = example(new api.Coxeter('A', 3), [1, 1, 1]);
  expect(cells.leftCells.map((c) => c.length).sort((a, b) => a - b)).toEqual([
    1, 1, 2, 2, 3, 3, 3, 3, 3, 3,
  ]);
  expect(cells.twoSidedCells.map((c) => c.length).sort((a, b) => a - b)).toEqual([1, 1, 4, 9, 9]);
});

it('changes B2 cells with unequal weights and preserves them under a positive common scaling', () => {
  const W = new api.Coxeter('B', 2);
  const equal = example(W, [1, 1]);
  const unequal = example(W, [1, 2]);
  const scaled = example(W, [2, 4]);
  expect(equal.leftCells).toHaveLength(4);
  expect(unequal.leftCells).toHaveLength(6);
  expect(equal.twoSidedCells).toHaveLength(3);
  expect(unequal.twoSidedCells).toHaveLength(5);
  for (const side of sides) {
    expect(scaled.preorder(side)).toEqual(unequal.preorder(side));
  }
});

it('exchanges left/right cells under inversion and preserves the two-sided preorder', () => {
  const cells = example(new api.Coxeter('G', 2), [1, 3]);
  const inverse = (word: readonly number[]): number[] => [...word].reverse();
  const partition = (parts: api.KazhdanLusztigCellPartition): string[] =>
    parts
      .map((part) =>
        part
          .map((w) => cells.basis.algebra.group.wordtoperm(w).join(','))
          .sort()
          .join(';'),
      )
      .sort();
  expect(partition(cells.leftCells.map((part) => part.map(inverse)))).toEqual(
    partition(cells.rightCells),
  );
  for (const x of cells.words) {
    for (const y of cells.words) {
      expect(cells.precedes('left', x, y)).toBe(cells.precedes('right', inverse(x), inverse(y)));
      expect(cells.precedes('two-sided', x, y)).toBe(
        cells.precedes('two-sided', inverse(x), inverse(y)),
      );
    }
  }
});

it('returns exact C-prime action coefficients which recompose in the original parent', () => {
  const cells = example(new api.Coxeter('B', 2), [1, 2], 'normalized', 'u');
  const basis = cells.basis;
  for (const side of ['left', 'right'] as const) {
    const action = cells.action(side, 1, [0, 1]);
    const recomposed = action.reduce(
      (sum, t) => sum.add(basis.basis(t.word).scale(t.coefficient)),
      basis.algebra.zero,
    );
    let product = basis.basis([1]).mul(basis.basis([0, 1]));
    if (side === 'right') {
      product = basis.basis([0, 1]).mul(basis.basis([1]));
    }
    expect(recomposed.equals(product)).toBe(true);
    expect(action.every((t) => basis.barCoefficient(t.coefficient).equals(t.coefficient))).toBe(
      true,
    );
  }
});

it('transports all cell preorders with a reordered paired B2 frame', () => {
  const W = new api.Coxeter('B', 2);
  const order = [1, 0];
  const first = example(W, [1, 3]);
  const second = example(
    new api.Coxeter(order.map((i) => order.map((j) => W.cartan[i][j]))),
    [3, 1],
  );
  const flip = (word: readonly number[]): number[] => word.map((s) => 1 - s);
  for (const side of sides) {
    for (const x of first.words) {
      for (const y of first.words) {
        expect(first.precedes(side, x, y)).toBe(second.precedes(side, flip(x), flip(y)));
      }
    }
  }
});

it('keeps cells, dense and quotient matrices frozen and uses group-element word semantics', () => {
  const cells = example(new api.Coxeter('A', 2), [1, 1]);
  const quotient = cells.cellPreorder('left');
  expect(quotient).toHaveLength(4);
  expect(Object.isFrozen(quotient) && quotient.every(Object.isFrozen)).toBe(true);
  expect(cells.cell('left', [0, 0])).toBe(cells.cell('left', []));
  expect(cells.cell('left', [0])).toBe(cells.cell('left', [1, 1, 0]));
  expect(cells.leftCells).toBe(cells.leftCells);
  expect(cells.preorder('left')).toBe(cells.preorder('left'));
  expect(cells.cellPreorder('left')).toBe(quotient);
  expect(cells.action('left', 0, [])).toBe(cells.action('left', 0, [1, 1]));
  expect(
    Object.isFrozen(cells) && Object.isFrozen(cells.words) && cells.words.every(Object.isFrozen),
  ).toBe(true);
});

it('checks invalid words and enumeration budgets before building any action', () => {
  const W = new api.Coxeter('A', 2);
  const v = api.MultivariateLaurentPolynomial.variable('v');
  const basis = new api.KazhdanLusztigBasis(new api.HeckeAlgebra(W, v.pow(2)), [1, 1]);
  const spy = vi.spyOn(api.KazhdanLusztigCells.prototype, 'action');
  try {
    for (const maximumElements of [0, 5, 0.5, NaN, Infinity]) {
      expect(() => new api.KazhdanLusztigCells(basis, { maximumElements })).toThrow(/enumeration/);
    }
    const cells = new api.KazhdanLusztigCells(basis, { maximumElements: 6 });
    expect(() => cells.cell('left', [-1])).toThrow(RangeError);
    expect(() => cells.precedes('left', [], [2])).toThrow(RangeError);
    expect(spy).not.toHaveBeenCalled();
    expect(() => cells.action('left', -1, [])).toThrow(RangeError);
    expect(() => cells.action('right', 0.5, [])).toThrow(RangeError);
    spy.mockClear();
    expect(cells.leftCells).toHaveLength(4);
    expect(spy).toHaveBeenCalled();
  } finally {
    spy.mockRestore();
  }
});

it('indexes cells from simple actions without materializing full Hecke elements', () => {
  const C = example(new api.Coxeter('B', 3), [3, 2, 2], 'normalized', 'u');
  const expand = vi.spyOn(api.KazhdanLusztigBasis.prototype, 'basis');
  const convert = vi.spyOn(api.KazhdanLusztigBasis.prototype, 'coordinates');
  try {
    const partitions = [C.leftCells, C.rightCells, C.twoSidedCells];
    for (const [axis, side] of sides.entries()) {
      for (const [index, cell] of partitions[axis].entries()) {
        for (const w of cell) {
          expect(C.cellIndex(side, [0, 0, ...w])).toBe(index);
          expect(C.cell(side, w)).toBe(cell);
          expect(C.basis.normalizedCoefficient([], w).variables.every((v) => v === 'u')).toBe(true);
        }
      }
    }
    expect(expand).not.toHaveBeenCalled();
    expect(convert).not.toHaveBeenCalled();
    expect(() => C.cellIndex('wrong' as 'left', [])).toThrow(RangeError);
    expect(() => C.cellIndex('left', [3])).toThrow(RangeError);
  } finally {
    expand.mockRestore();
    convert.mockRestore();
  }
});

it('retains sparse unequal corrections at large integral weights and checks exponent overflow', () => {
  const u = api.MultivariateLaurentPolynomial.variable('u');
  const C = example(new api.Coxeter('B', 2), [1000000007, 2], 'normalized', 'u');
  const action = C.action('left', 0, [1, 0]);
  expect(action.map((t) => t.word)).toEqual([[0], [0, 1, 0]]);
  expect(action[0].coefficient.equals(u.pow(1000000005).add(u.pow(-1000000005)))).toBe(true);
  const unsafe = example(new api.Coxeter('B', 2), [Number.MAX_SAFE_INTEGER, 1], 'normalized', 'u');
  expect(() => unsafe.action('left', 0, [1])).toThrow(RangeError);
});

it('rejects a large ambient group at the size guard', () => {
  const W = new api.Coxeter('E', 8);
  const v = api.MultivariateLaurentPolynomial.variable('v');
  const basis = new api.KazhdanLusztigBasis(
    new api.HeckeAlgebra(W, v.pow(2)),
    Array<number>(8).fill(1),
  );
  expect(() => new api.KazhdanLusztigCells(basis)).toThrow(/enumeration/);
});

it('computes the Boolean-lattice preorder on 64 commuting group elements', () => {
  const W = new api.Coxeter(
    Array.from({ length: 6 }, (_, i) => Array.from({ length: 6 }, (_, j) => 2 * Number(i === j))),
  );
  const cells = example(W, [1, 2, 3, 4, 5, 6]);
  expect(cells.words).toHaveLength(64);
  for (const side of sides) {
    for (const lower of cells.words) {
      for (const upper of cells.words) {
        expect(cells.precedes(side, lower, upper)).toBe(upper.every((s) => lower.includes(s)));
      }
    }
  }
  expect(cells.leftCells).toHaveLength(64);
  expect(cells.rightCells).toHaveLength(64);
  expect(cells.twoSidedCells).toHaveLength(64);
});

it('retains the identity cell and reflexive preorder for the trivial group', () => {
  const cells = example(new api.Coxeter([]), []);
  for (const side of sides) {
    expect(cells.cell(side, [])).toEqual([[]]);
    expect(cells.preorder(side)).toEqual([[true]]);
    expect(cells.cellPreorder(side)).toEqual([[true]]);
  }
});
