import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import * as coxeter from '../src/coxeter/Coxeter.js';
import { readFixture } from './fixtures/FixtureIO.ts';
import { signedHeckeParent as oracleParent } from './fixtures/HeckeSourceReference.ts';

const { Coxeter, HeckeAlgebra, KazhdanLusztigBasis, MultivariateLaurentPolynomial: P } = api;
const fixture = readFixture(
  'hecke-kl-basis.json',
  new URL('./fixtures/oracles/hecke-kl-basis.json', import.meta.url),
);
const v = P.variable('v');

it('extracts every equal-weight P(y,w) exactly from the pinned C-prime coefficients', () => {
  let count = 0;
  for (const c of fixture.cases.filter((c) => c.weights.every((a) => a === c.weights[0]))) {
    const H = oracleParent(api, { ...c, variables: [c.variable] });
    const C = new KazhdanLusztigBasis(H, c.weights, { normalization: c.mode });
    for (const [j, w] of c.basisWords.entries()) {
      const sparse = new Map(c.cprime[j]);
      for (const [i, y] of c.basisWords.entries()) {
        const coefficients: bigint[] = [];
        for (const [[exponent], coefficient] of sparse.get(i) ?? []) {
          let shift = c.wordWeights[j];
          if (c.mode === 'normalized') {
            shift -= c.wordWeights[i];
          }
          const degree = (exponent + shift) / (2 * c.weights[0]);
          expect(Number.isSafeInteger(degree) && degree >= 0).toBe(true);
          while (coefficients.length <= degree) {
            coefficients.push(0n);
          }
          coefficients[degree] = BigInt(coefficient);
        }
        const expected = new api.LaurentPolynomial(coefficients);
        expect(C.polynomial(y, w)).toEqual(expected);
        expect(api.kazhdanLusztigPolynomial(H.group, y, w)).toEqual(expected);
        count++;
      }
    }
  }
  expect(count).toBe(6256);
}, 20000);

it('anchors the singular 3412 and 4231 permutations in S4 and the zero and diagonal conventions', () => {
  const W = new Coxeter('A', 3);
  for (const w of [
    [1, 0, 2, 1],
    [0, 1, 2, 1, 0],
  ]) {
    expect(api.kazhdanLusztigPolynomial(W, [], w).coefficients).toEqual([1n, 1n]);
  }
  expect(api.kazhdanLusztigPolynomial(W, [0], [0])).toEqual(api.LaurentPolynomial.of(1));
  expect(api.kazhdanLusztigPolynomial(W, [1], [0]).isZero).toBe(true);
  expect(api.kazhdanLusztigPolynomial(W, [0, 1], [0]).isZero).toBe(true);
  expect(api.kazhdanLusztigPolynomial(W, [0, 0], [])).toEqual(api.LaurentPolynomial.of(1));
  expect(api.kazhdanLusztigPolynomial(new Coxeter([]), [], [])).toEqual(
    api.LaurentPolynomial.of(1),
  );
});

it('treats a common weight as q=v^(2d), leaving unequal coefficients in the actual Laurent variable', () => {
  const W = new Coxeter('B', 2);
  for (const mode of ['standard', 'normalized'] as const) {
    const make = (weights: readonly number[]) =>
      new KazhdanLusztigBasis(
        new HeckeAlgebra(
          W,
          weights.map((a) =>
            mode === 'standard'
              ? ([v.pow(2 * a), -1] as const)
              : ([v.pow(a), v.pow(-a).neg()] as const),
          ),
        ),
        weights,
        { normalization: mode },
      );
    const base = make([1, 1]),
      scaled = make([3, 3]),
      unequal = make([1, 3]);
    const words = api.allwords(W);
    for (const w of words) {
      for (const y of words) {
        expect(scaled.polynomial(y, w)).toEqual(base.polynomial(y, w));
      }
    }
    expect(() => unequal.polynomial([], [0, 1, 0])).toThrow(/equal.*weight|common.*weight/);
    const w = [0, 1, 0];
    expect(unequal.normalizedCoefficient(w, w).equals(1)).toBe(true);
    expect(unequal.normalizedCoefficient([1], w).variables.every((x) => x === 'v')).toBe(true);
  }
});

it('rescales a nonconstant S4 polynomial exactly in an alternate Laurent variable', () => {
  const W = new Coxeter('A', 3),
    u = P.variable('u');
  for (const normalization of ['standard', 'normalized'] as const) {
    const pair =
      normalization === 'standard'
        ? ([u.pow(6), -1] as const)
        : ([u.pow(3), u.pow(-3).neg()] as const);
    const K = new KazhdanLusztigBasis(
      new HeckeAlgebra(
        W,
        W.rank.map(() => pair),
      ),
      [3, 3, 3],
      { normalization, variable: 'u' },
    );
    expect(K.polynomial([], [1, 0, 2, 1]).coefficients).toEqual([1n, 1n]);
    expect(K.normalizedCoefficient([], [1, 0, 2, 1])).toEqual(u.pow(-12).add(u.pow(-6)));
  }
});

it('preserves transported frames and factors over interleaved unequal-weight components', () => {
  const W = new Coxeter('A', 3),
    order = [2, 0, 1];
  const moved = new Coxeter(order.map((i) => order.map((j) => W.cartan[i][j])));
  const w = [1, 0, 2, 1],
    image = (word: readonly number[]) => word.map((s) => order.indexOf(s));
  expect(api.kazhdanLusztigPolynomial(moved, [], image(w))).toEqual(
    api.kazhdanLusztigPolynomial(W, [], w),
  );
  const product = new Coxeter([
    [2, 0, -1, 0],
    [0, 2, 0, -1],
    [-1, 0, 2, 0],
    [0, -1, 0, 2],
  ]);
  const weights = [1, 3, 1, 3];
  const C = new KazhdanLusztigBasis(
    new HeckeAlgebra(
      product,
      weights.map((a) => [v.pow(2 * a), -1] as const),
    ),
    weights,
  );
  expect(C.normalizedCoefficient([], [0, 1, 2, 3])).toEqual(v.pow(-8));
  expect(C.normalizedCoefficient([0, 1], [0, 1, 2, 3])).toEqual(v.pow(-4));
  expect(() => C.polynomial([], [0, 1])).toThrow(/equal.*weight|common.*weight/);
});

it('explores only the requested support and rejects invalid group words', () => {
  const W = new Coxeter('E', 8);
  const enumerate = vi.spyOn(coxeter, 'allwords').mockImplementation(() => {
    throw new Error('Enumeration');
  });
  try {
    expect(api.kazhdanLusztigPolynomial(W, [], [0, 2, 3])).toEqual(api.LaurentPolynomial.of(1));
    expect(enumerate).not.toHaveBeenCalled();
    expect(() => api.kazhdanLusztigPolynomial(W, [], [8])).toThrow(RangeError);
  } finally {
    enumerate.mockRestore();
  }
});

it('satisfies the classical KL79 recurrence independently in A3 and B3', () => {
  let equations = 0;
  for (const W of [new Coxeter('A', 3), new Coxeter('B', 3)]) {
    const words = api.allwords(W);
    const index = new Map(words.map((w, i) => [W.wordtoperm(w).join(','), i]));
    const position = (w: readonly number[]) => {
      const i = index.get(W.wordtoperm(w).join(','));
      if (i === undefined) {
        throw new Error('Missing finite Coxeter element');
      }
      return i;
    };
    const values = words.map((y) => words.map((w) => api.kazhdanLusztigPolynomial(W, y, w)));
    for (const [j, w] of words.entries()) {
      if (w.length === 0) {
        continue;
      }
      const s = w[w.length - 1],
        v = position(w.slice(0, -1));
      for (const [i, y] of words.entries()) {
        if (!api.bruhat(W, W.wordtocoxelm(y), W.wordtocoxelm(w))) {
          continue;
        }
        const ys = position([...y, s]);
        const c = Number(words[ys].length < y.length);
        let expected = values[ys][v].shift(1 - c).add(values[i][v].shift(c));
        for (const [k, z] of words.entries()) {
          const gap = words[v].length - z.length;
          if (gap <= 0 || gap % 2 === 0 || words[position([...z, s])].length >= z.length) {
            continue;
          }
          const mu = values[k][v].coefficient((gap - 1) / 2);
          if (mu !== 0n) {
            expected = expected.sub(values[i][k].shift((w.length - z.length) / 2).mul(mu));
          }
        }
        expect(values[i][j]).toEqual(expected);
        equations++;
      }
    }
  }
  expect(equations).toBeGreaterThan(1000);
});
