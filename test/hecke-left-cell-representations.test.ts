import { expect, it, vi } from 'vitest';
import {
  Coxeter,
  HeckeAlgebra,
  heckeCharacterTable,
  KazhdanLusztigBasis,
  KazhdanLusztigCells,
} from '../src/index.js';
import {
  MultivariateLaurentPolynomial as P,
  type HeckeRepresentationMatrix,
  type KazhdanLusztigCellRepresentation,
} from '../src/hecke/index.js';
import { cellExample } from './hecke/CellExample.js';

const v = P.variable('v');
const q = v.pow(2);
const zero = P.of(0),
  one = P.of(1),
  minus = P.of(-1);

/** Compare coefficients explicitly, including zero entries and lower Laurent powers. */
function check(actual: HeckeRepresentationMatrix, expected: HeckeRepresentationMatrix): void {
  expect(actual.length).toBe(expected.length);
  for (const [i, row] of expected.entries()) {
    expect(actual[i].length).toBe(row.length);
    for (const [j, x] of row.entries()) {
      expect(actual[i][j].equals(x), 'entry (' + i + ',' + j + ')').toBe(true);
    }
  }
}

it('takes the left ideal quotient even when the span of the cell is not an ideal', () => {
  const C = cellExample(new Coxeter('A', 1), [1]);
  expect(C.action('left', 0, []).map((t) => t.word)).toEqual([[0]]);
  expect(C.precedes('left', [0], [])).toBe(true);
  const sign = C.leftCellRepresentation([]);
  const trivial = C.leftCellRepresentation([0]);
  expect(sign.convention).toBe('cprime');
  expect(sign.algebra).toBe(C.basis.algebra);
  expect(sign.cell).toBe(C.leftCells[0]);
  expect(sign.dimension).toBe(1);
  check(sign.generator(0), [[minus]]);
  check(trivial.generator(0), [[q]]);
  expect(sign.character().constituents).toEqual([0]);
  expect(trivial.character().constituents).toEqual([1]);
  expect(C.leftCellRepresentation([], 'sign-dual').character().constituents).toEqual([1]);
  expect(C.leftCellRepresentation([0], 'sign-dual').character().constituents).toEqual([0]);
});

it('keeps the A2 basis (s,ts), with target rows and source columns in both normalizations', () => {
  const W = new Coxeter('A', 2);
  const normalized = cellExample(W, [1, 1], 'normalized').leftCellRepresentation([0]);
  check(normalized.generator(0), [
    [v, one],
    [zero, v.pow(-1).neg()],
  ]);
  check(normalized.generator(1), [
    [v.pow(-1).neg(), zero],
    [one, v],
  ]);
  const C = cellExample(W, [1, 1]);
  const R: KazhdanLusztigCellRepresentation = C.leftCellRepresentation([0]);
  expect(R.cell).toEqual([[0], [1, 0]]);
  expect(R).toBe(C.leftCellRepresentation([1, 0]));
  expect(R).toBe(C.leftCellRepresentation([1, 1, 0]));
  expect(R.dimension).toBe(2);
  check(R.generators[0], [
    [q, v],
    [zero, minus],
  ]);
  check(R.generators[1], [
    [minus, zero],
    [v, q],
  ]);
  check(R.matrix([0, 1]), [
    [zero, v.pow(3)],
    [v.neg(), q.neg()],
  ]);
  check(R.matrix([1, 0]), [
    [q.neg(), v.neg()],
    [v.pow(3), zero],
  ]);
  const character = R.character();
  expect(character.table.algebra).toBe(R.algebra);
  expect(character.table.rowLabels).toEqual(['111', '21', '3']);
  expect(character.values).toEqual([P.of(2), q.sub(1), q.neg()]);
  expect(character.multiplicities).toEqual([0, 1, 0]);
  expect(character.constituents).toEqual([1]);
  expect(R.character(character.table)).toBe(character);
  expect(R.character()).toBe(character);
  expect(R.generators[0]).toBe(R.generator(0));
  for (const value of [
    R,
    R.cell,
    R.generators,
    R.generator(0),
    R.generator(0)[0],
    character,
    character.values,
    character.multiplicities,
    character.constituents,
  ]) {
    expect(Object.isFrozen(value)).toBe(true);
  }
});

it('converts generators explicitly to the pinned equal-weight descent convention', () => {
  // Chevie.jl KL.jl:994–1017, Chars.jl:1581–1598, HeckeAlgebras.jl:827–834.
  // The two A2 nodes have descent sets {s},{t} and the edge has mu=1.
  const C = cellExample(new Coxeter('A', 2), [1, 1]);
  const R = C.leftCellRepresentation([0], 'sign-dual');
  expect(R.cell).toBe(C.leftCellRepresentation([0]).cell);
  expect(R.convention).toBe('sign-dual');
  check(R.generator(0), [
    [minus, v.neg()],
    [zero, q],
  ]);
  check(R.generator(1), [
    [q, zero],
    [v.neg(), minus],
  ]);
  expect(R.character().constituents).toEqual([1]);
});

it('distinguishes written products, reduced group elements and arbitrary Hecke elements', () => {
  const R = cellExample(new Coxeter('A', 2), [1, 1]).leftCellRepresentation([0]);
  const H = R.algebra;
  check(R.matrix([]), [
    [one, zero],
    [zero, one],
  ]);
  check(R.matrix([0, 0]), [
    [q.pow(2), v.mul(q.sub(1))],
    [zero, one],
  ]);
  check(R.matrix(H.T([0, 0])), R.matrix([0, 0]));
  check(R.matrix(H.basis([0, 0])), R.matrix([]));
  check(R.matrix(H.zero), [
    [zero, zero],
    [zero, zero],
  ]);
  const z = P.variable('z');
  const element = H.T([0, 0]).scale(z).sub(H.scalar(3));
  expect(R.trace(element).equals(q.pow(2).add(1).mul(z).sub(6))).toBe(true);
  expect(R.trace([0, 0]).equals(q.pow(2).add(1))).toBe(true);
  expect(R.trace(H.basis([0, 0])).equals(2)).toBe(true);
});

it('handles the unit, validates parent identity and preserves the enumeration guard', () => {
  const unit = cellExample(new Coxeter([]), []);
  const R = unit.leftCellRepresentation([]);
  expect(R.dimension).toBe(1);
  expect(R.generators).toEqual([]);
  check(R.matrix([]), [[one]]);
  expect(R.trace([]).equals(1)).toBe(true);
  expect(R.character().multiplicities).toEqual([1]);
  expect(R.character().constituents).toEqual([0]);
  expect(unit.leftCellRepresentation([], 'sign-dual').trace([]).equals(1)).toBe(true);
  expect(() => R.generator(0)).toThrow(RangeError);
  const W = new Coxeter('A', 2);
  const H = new HeckeAlgebra(W, q);
  const basis = new KazhdanLusztigBasis(H, [1, 1]);
  const spy = vi.spyOn(KazhdanLusztigBasis.prototype, 'basis');
  try {
    expect(() => new KazhdanLusztigCells(basis, { maximumElements: 5 })).toThrow(/enumeration/);
    const C = new KazhdanLusztigCells(basis, { maximumElements: 6 });
    expect(() => C.leftCellRepresentation([2])).toThrow(RangeError);
    expect(() => C.leftCellRepresentation([], 'other' as 'cprime')).toThrow(RangeError);
    expect(spy).not.toHaveBeenCalled();
    const sign = C.leftCellRepresentation([]);
    for (const bad of [-1, 2, 1.5, Infinity, NaN]) {
      expect(() => sign.generator(bad)).toThrow(RangeError);
      expect(() => sign.matrix([bad])).toThrow(RangeError);
      expect(() => sign.trace([bad])).toThrow(RangeError);
    }
    const other = new HeckeAlgebra(W, q);
    expect(() => sign.matrix(other.one)).toThrow(/parent/);
    expect(() => sign.trace(other.zero)).toThrow(/parent/);
    expect(() => sign.character(heckeCharacterTable(other))).toThrow(/parent/);
  } finally {
    spy.mockRestore();
  }
});
