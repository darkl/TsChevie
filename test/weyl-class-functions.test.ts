import { describe, expect, it } from 'vitest';
import { Coxeter } from '../src/coxeter/Coxeter.js';
import { blockDiagonal } from '../src/algebra/Matrix.js';
import { Rational } from '../src/algebra/Rational.js';
import { weylCharacterTable } from '../src/hecke/weyl/index.js';

describe('ordinary Weyl class functions', () => {
  it('agrees with the ordered S4 square in Chevie.jl Chars.jl', async () => {
    const T = await weylCharacterTable(new Coxeter('A', 3));
    expect(T.size).toBe(5n);
    expect(T.order).toBe(24n);
    expect([...T.rows()].map((r) => r.label)).toEqual(['1111', '211', '22', '31', '4']);
    const f = T.character(1);
    expect(f.degree.equals(3)).toBe(true);
    expect(f.scalarProduct(f).equals(1)).toBe(true);
    const square = f.tensor(f);
    expect([...square.decompose()].map((x) => [x.index, x.multiplicity])).toEqual([
      [1n, 1n],
      [2n, 1n],
      [3n, 1n],
      [4n, 1n],
    ]);
    expect(square.degree.equals(9)).toBe(true);
    expect(f.add(T.character(3)).scalarProduct(f).equals(1)).toBe(true);
    expect(
      T.classFunction([1, 0, 0, 0, 0]).scalarProduct(T.constant(1)).equals(new Rational(1, 24)),
    ).toBe(true);
    expect(() => [...T.classFunction([1, 0, 0, 0, 0]).decompose()]).toThrow(/integral/);
    expect(
      [...T.classFunction([1, 0, 0, 0, 0]).coefficients()][1].multiplicity.equals(
        new Rational(1, 8),
      ),
    ).toBe(true);
  });

  it('powers preserve the native D split labels, including even exponents', async () => {
    const T = await weylCharacterTable(new Coxeter('D', 4));
    const plus = T.classIndex({ family: 'D', bipartition: [[4], []], degeneracy: 0 });
    const minus = T.classIndex({ family: 'D', bipartition: [[4], []], degeneracy: 1 });
    const a = T.column(T.power(plus, 2)),
      b = T.column(T.power(minus, 2));
    expect(a.parameter).toEqual({ family: 'D', bipartition: [[2, 2], []], degeneracy: 0 });
    expect(b.parameter).toEqual({ family: 'D', bipartition: [[2, 2], []], degeneracy: 1 });
    expect(T.power(plus, 0)).toBe(0n);
    expect(T.power(plus, -1)).toBe(plus);
    expect(T.column(plus).order).toBe(4n);
  });

  it('supports exact product indices and factored operations beyond array limits', async () => {
    const W = new Coxeter(
      Array.from({ length: 40 }, () => new Coxeter('A', 2).cartan).reduce(
        (a, b) => blockDiagonal(a, b),
        [] as number[][],
      ),
    );
    const T = await weylCharacterTable(W);
    expect(T.size).toBe(3n ** 40n);
    const row = Array<bigint>(40).fill(1n),
      column = Array<bigint>(40).fill(2n);
    const f = T.character(row);
    expect(f.degree.equals(2n ** 40n)).toBe(true);
    expect(T.value(row, column)).toBe(1n);
    expect(f.scalarProduct(f).equals(1)).toBe(true);
    expect(f.tensor(f).multiplicity(row).equals(1)).toBe(true);
    expect([...f.decompose()].map((x) => x.index)).toEqual([T.rowIndex(T.row(row).parameter)]);
    expect(T.power(column, 3)).toBe(0n);
    expect(() => T.powerMap(2)).toThrow(/array/);
  });

  it('handles the rank-zero unit and explicitly rejects incompatible domains', async () => {
    const T = await weylCharacterTable(new Coxeter([]));
    expect(T.size).toBe(1n);
    expect(T.order).toBe(1n);
    expect(T.column(0)).toMatchObject({ word: [], classSize: 1n, order: 1n });
    expect(T.value([], [])).toBe(1n);
    const f = T.constant(1);
    expect(Object.isFrozen(f)).toBe(true);
    expect(Reflect.set(f, 'table', {})).toBe(false);
    expect(f.table).toBe(T);
    expect(T.power([], -198n)).toBe(0n);
    expect([...T.constant(3).decompose()].map((x) => x.multiplicity)).toEqual([3n]);
    expect(T.character(0).tensor(T.constant(2)).value(0).equals(2)).toBe(true);
    const other = await weylCharacterTable(new Coxeter('A', 1));
    expect(() => T.character(0).tensor(other.character(0))).toThrow(/same table/);
    expect(() => T.power(0, 1.5)).toThrow(/integer/);
    expect(() => T.classFunction([])).toThrow(/length/);
  });
});
