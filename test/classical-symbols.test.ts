// Classical-symbol expectations follow MIT Chevie.jl src/Symbols.jl and src/Uch.jl.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import { describe, expect, it } from 'vitest';
import { Rational } from '../src/algebra/Rational.js';
import {
  ClassicalSymbol,
  bipartitions,
  classicalFourier,
  classicalSymbols,
} from '../src/unipotent/classical/characters/ClassicalSymbols.js';
import { signedCharacterData } from '../src/unipotent/classical/characters/SignedCharacters.js';

describe('rank-generic classical symbols and signed partitions', () => {
  it('uses the signed-cycle partition order in rank two', () => {
    expect(bipartitions(2)).toEqual([
      [[1, 1], []],
      [[1], [1]],
      [[], [1, 1]],
      [[2], []],
      [[], [2]],
    ]);
    expect(classicalSymbols(2).map((s) => s.rows)).toEqual([
      [[1, 2], [0]],
      [[0, 2], [1]],
      [
        [0, 1, 2],
        [1, 2],
      ],
      [[2], []],
      [[0, 1], [2]],
      [[0, 1, 2], []],
    ]);
  });
  it.each([
    [0, 1, 1],
    [1, 2, 2],
    [2, 5, 6],
    [3, 10, 12],
    [4, 20, 25],
    [5, 36, 46],
    [6, 65, 86],
  ])('enumerates rank %s without a rank ladder', (rank, pairs, symbols) => {
    expect(bipartitions(rank)).toHaveLength(pairs);
    const values = classicalSymbols(rank);
    expect(values).toHaveLength(symbols);
    expect(new Set(values.map(String)).size).toBe(symbols);
    for (const s of values) {
      expect(s.rank).toBe(rank);
      expect(s.defect % 2).toBe(1);
      expect(Object.isFrozen(s.rows[0])).toBe(true);
    }
  });
  it('normalizes shifts and validates beta sets', () => {
    const s = new ClassicalSymbol([
      [0, 2, 3],
      [0, 1],
    ]);
    expect(s.rows).toEqual([[1, 2], [0]]);
    expect(s.equals(new ClassicalSymbol([[0], [1, 2]]))).toBe(true);
    expect(s.rank).toBe(2);
    expect(s.defect).toBe(1);
    expect(() => new ClassicalSymbol([[1, 1], []])).toThrow(/increasing/);
    expect(() => new ClassicalSymbol([[0.5], []])).toThrow(/integer/);
    expect(() => bipartitions(-1)).toThrow();
  });
  it('matches the six-character rank-two Fourier matrix', () => {
    expect(classicalFourier(classicalSymbols(2)).map((r) => r.map(String))).toEqual([
      ['1/2', '1/2', '0', '0', '-1/2', '-1/2'],
      ['1/2', '1/2', '0', '0', '1/2', '1/2'],
      ['0', '0', '1', '0', '0', '0'],
      ['0', '0', '0', '1', '0', '0'],
      ['-1/2', '1/2', '0', '0', '1/2', '-1/2'],
      ['-1/2', '1/2', '0', '0', '-1/2', '1/2'],
    ]);
  });
  it.each([2, 3, 4, 5])('satisfies exact Fourier orthogonality in rank %s', (rank) => {
    const f = classicalFourier(classicalSymbols(rank));
    for (let i = 0; i < f.length; i++) {
      for (let j = 0; j < f.length; j++) {
        expect(
          f[i]
            .reduce(
              (sum, x, k) => (x.numerator === 0n ? sum : sum.add(x.mul(f[j][k]))),
              new Rational(0),
            )
            .equals(i === j ? 1 : 0),
        ).toBe(true);
      }
    }
  });
  it('matches the B2 signed character table', () => {
    expect(signedCharacterData(2).characters).toEqual([
      [1n, 1n, 1n, -1n, -1n],
      [2n, 0n, -2n, 0n, 0n],
      [1n, -1n, 1n, -1n, 1n],
      [1n, 1n, 1n, 1n, 1n],
      [1n, -1n, 1n, 1n, -1n],
    ]);
  });
  it.each([0, 1, 2, 3, 4, 5])(
    'satisfies signed character orthogonality and class sizes in rank %s',
    (rank) => {
      const d = signedCharacterData(rank);
      expect(d.classSizes.reduce((s, x) => s + x, 0n)).toBe(d.order);
      for (let i = 0; i < d.characters.length; i++) {
        for (let j = 0; j < d.characters.length; j++) {
          expect(
            d.characters[i].reduce((s, x, k) => s + x * d.characters[j][k] * d.classSizes[k], 0n),
          ).toBe(i === j ? d.order : 0n);
        }
      }
    },
  );
});
