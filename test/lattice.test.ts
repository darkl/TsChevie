import { describe, expect, it } from 'vitest';
import { integerKernel, rowHermite, smithNormalForm } from '../src/algebra/IntegerLattice.js';
import { bigMultiply, fractions, inverse, toBig } from '../src/algebra/Matrix.js';
import { IntegerLattice, Rational } from '../src/index.js';

describe('exact integer lattices', () => {
  it('computes saturated kernels, including vectors lost by clearing denominators one basis vector at a time', () => {
    const kernel = integerKernel([[2, 1, 1]]);
    expect(kernel.rank).toBe(2);
    expect(kernel.contains([0, 1, -1])).toBe(true);
    expect(kernel.contains([1, -1, -1])).toBe(true);
    expect(kernel.contains([1, 0, 0])).toBe(false);
    expect(kernel.quotient.torsion).toEqual([]);
  });
  it('retains quotient invariants beyond floating point integer precision', () => {
    const p = 9007199254740991,
      q = 9007199254740989;
    const L = new IntegerLattice([
      [p, 0],
      [0, q],
    ]);
    expect(L.quotient.torsion).toEqual([BigInt(p) * BigInt(q)]);
    expect(L.contains([p, q])).toBe(true);
    expect(L.contains([1, 0])).toBe(false);
  });
  it('saturates a nonprimitive lattice and preserves its ambient rank', () => {
    const L = new IntegerLattice([
      [2, 2, 0],
      [0, 4, 4],
    ]);
    expect(L.quotient).toEqual({ freeRank: 1, torsion: [2n, 4n] });
    const S = L.saturation();
    expect(S.contains([1, 1, 0])).toBe(true);
    expect(S.contains([0, 1, 1])).toBe(true);
    expect(S.contains([1, 0, 0])).toBe(false);
    expect(S.quotient).toEqual({ freeRank: 1, torsion: [] });
  });
  it('verifies Smith transformations and divisibility on deterministic rectangular samples', () => {
    let seed = 9173;
    const next = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return (seed % 15) - 7;
    };
    for (let sample = 0; sample < 100; sample++) {
      const rows = 1 + (sample % 4),
        cols = 1 + (Math.floor(sample / 4) % 4);
      const A = Array.from({ length: rows }, () => Array.from({ length: cols }, next));
      const S = smithNormalForm(A);
      expect(bigMultiply(bigMultiply(S.left, toBig(A)), S.right)).toEqual(S.diagonal);
      for (let i = 0; i < rows; i++) {
        for (let j = 0; j < cols; j++) {
          if (i !== j) {
            expect(S.diagonal[i][j]).toBe(0n);
          }
        }
      }
      for (let i = 0; i < S.rank; i++) {
        expect(S.diagonal[i][i] > 0n).toBe(true);
        if (i > 0) {
          expect(S.diagonal[i][i] % S.diagonal[i - 1][i - 1]).toBe(0n);
        }
      }
      const H = rowHermite(A),
        L = new IntegerLattice(A, cols);
      expect(rowHermite(H)).toEqual(H);
      for (const row of A) {
        expect(L.contains(row)).toBe(true);
      }
    }
  });
  it('rejects nonintegral and incorrectly shaped lattice inputs', () => {
    expect(() => new IntegerLattice([[1, 2], [3]])).toThrow();
    expect(() => new IntegerLattice([[0.1]])).toThrow();
    expect(() => new IntegerLattice([[1, 0]]).contains([1])).toThrow();
  });
});

describe('exact rational arithmetic', () => {
  it('normalizes signs, zeros, division, and values larger than safe integers', () => {
    const q = new Rational(-4, -6);
    expect(q.toString()).toBe('2/3');
    expect(q.add(new Rational(1, 3)).equals(1)).toBe(true);
    expect(q.sub(q).toString()).toBe('0');
    expect(q.mul(3).div(2).toBigInt()).toBe(1n);
    expect(new Rational(10n ** 30n, 3n).mul(3).toBigInt()).toBe(10n ** 30n);
    expect(() => q.toBigInt()).toThrow();
    expect(() => new Rational(1, 0)).toThrow();
    expect(() => q.div(0)).toThrow();
    expect(() => new Rational(0.5)).toThrow();
  });
  it('inverts with exact pivoting rather than numerical approximation', () => {
    const A = [
        [0, 2],
        [3, 4],
      ] as const,
      B = inverse(fractions(A));
    expect(B.map((row) => row.map((x) => x.toString()))).toEqual([
      ['-2/3', '1/3'],
      ['1/2', '0'],
    ]);
    expect(() =>
      inverse(
        fractions([
          [1, 1],
          [1, 1],
        ]),
      ),
    ).toThrow();
  });
});
