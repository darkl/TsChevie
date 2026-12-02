import { describe, expect, it } from 'vitest';
import { Coxeter, allwords, bruhat, cartanmat, longestperm } from '../src/index.js';

describe('finite crystallographic Coxeter API', () => {
  it('retains zero-based words and the existing G2 root order', () => {
    const W = new Coxeter('G', 2);
    expect(W.order).toBe(12);
    expect(W.N).toBe(6);
    expect(W.rank).toEqual([0, 1]);
    expect(W.roots.slice(0, W.N)).toEqual([
      [1, 0],
      [0, 1],
      [1, 1],
      [1, 2],
      [1, 3],
      [2, 3],
    ]);
    expect(W.cartan).toEqual([
      [2, -1],
      [-3, 2],
    ]);
    expect(W.permtoword(longestperm(W))).toHaveLength(6);
  });

  it.each([
    ['A', 3, 24, 6],
    ['B', 3, 48, 9],
    ['C', 3, 48, 9],
    ['D', 4, 192, 12],
    ['E', 6, 51840, 36],
    ['E', 7, 2903040, 63],
    ['E', 8, 696729600, 120],
    ['F', 4, 1152, 24],
    ['G', 2, 12, 6],
  ] as const)('%s%d has the expected invariants', (t, n, o, N) => {
    const W = new Coxeter(t, n);
    expect(W.order).toBe(o);
    expect(W.N).toBe(N);
    expect(W.degrees.reduce((a, b) => a * b, 1)).toBe(o);
    expect(W.permtoword(longestperm(W))).toHaveLength(N);
  });

  it('round trips every A3 element and checks Bruhat order by the subword criterion', () => {
    const W = new Coxeter('A', 3);
    const words = allwords(W);
    expect(words).toHaveLength(24);
    expect(new Set(words.map((w) => W.wordtoperm(w).join(','))).size).toBe(24);
    for (const w of words) {
      expect(W.wordtoperm(W.permtoword(W.wordtoperm(w)))).toEqual(W.wordtoperm(w));
      const subwords = new Set<string>();
      for (let mask = 0; mask < 2 ** w.length; mask++) {
        subwords.add(W.wordtoperm(w.filter((_, i) => mask & (1 << i))).join(','));
      }
      for (const y of words) {
        expect(bruhat(W, W.wordtocoxelm(y), W.wordtocoxelm(w))).toBe(
          subwords.has(W.wordtoperm(y).join(',')),
        );
      }
    }
  });

  it('rejects invalid words, non-group permutations, affine matrices, and unsupported types', () => {
    const W = new Coxeter('A', 2);
    expect(() => W.wordtoperm([2])).toThrow(RangeError);
    expect(() => W.permtoword([0, 0, 0, 0, 0, 0])).toThrow();
    expect(
      () =>
        new Coxeter([
          [2, -2],
          [-2, 2],
        ]),
    ).toThrow(/finite/);
    expect(() => cartanmat('H', 3)).toThrow(/supported/i);
    expect(() => cartanmat('F', 3)).toThrow(RangeError);
  });
});

it.each([
  ['A', 3],
  ['B', 2],
] as const)('%s%d matrix and compact representations agree on every element', (type, rank) => {
  const W = new Coxeter(type, rank);
  for (const word of allwords(W)) {
    const matrix = W.wordtomat(word);
    expect(W.coxelmtomat(W.wordtocoxelm(word))).toEqual(matrix);
    const images = W.roots.map((root) =>
      matrix[0].map((_, j) => root.reduce((s, x, i) => s + x * matrix[i][j], 0)),
    );
    expect(images).toEqual(W.wordtoperm(word).map((i) => W.roots[i]));
  }
});
