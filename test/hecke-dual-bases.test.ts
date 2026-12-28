import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import * as coxeter from '../src/coxeter/Coxeter.js';
import { readFixture } from './fixtures/FixtureIO.ts';
import {
  oraclePolynomial,
  signedHeckeParent as oracleParent,
} from './fixtures/HeckeSourceReference.ts';
import { blockDiagonal } from '../src/algebra/Matrix.js';

const { Coxeter, HeckeAlgebra, KazhdanLusztigBasis, MultivariateLaurentPolynomial: P } = api;
const v = P.variable('v');
const fixture = readFixture(
  'hecke-kl-basis.json',
  new URL('./fixtures/oracles/hecke-kl-basis.json', import.meta.url),
);
function example(
  W: api.Coxeter,
  weights: readonly number[],
  normalization: api.HeckeNormalization = 'standard',
) {
  const H = new HeckeAlgebra(
    W,
    weights.map((a) =>
      normalization === 'standard'
        ? ([v.pow(2 * a), -1] as const)
        : ([v.pow(a), v.pow(-a).neg()] as const),
    ),
  );
  return new KazhdanLusztigBasis(H, weights, { normalization });
}

it('reproduces the pinned beta and signed-alt formulas on all native dual coefficients', () => {
  let count = 0;
  for (const c of fixture.cases) {
    const H = oracleParent(api, { ...c, variables: [c.variable] });
    const K = new KazhdanLusztigBasis(H, c.weights, { normalization: c.mode });
    const w0 = c.basisWords.find((w) => w.length === H.group.N);
    if (w0 === undefined) {
      throw new Error('Missing longest element');
    }
    const indices = new Map(c.basisWords.map((w, i) => [H.group.wordtoperm(w).join(','), i]));
    for (const w of c.basisWords) {
      const comp = indices.get(H.group.wordtoperm([...w0, ...w]).join(','));
      if (comp === undefined) {
        throw new Error('Missing longest complement');
      }
      const expected = c.cprime[comp].map(([i, coefficients]) => {
        const target = H.group.permtoword(H.group.wordtoperm([...w0, ...c.basisWords[i]]));
        let coefficient = oraclePolynomial(api, [c.variable], coefficients);
        coefficient = new P(
          coefficient.terms.map((t) => ({
            coefficient: t.coefficient,
            powers: t.powers.map(([s, e]) => [s, -e] as const),
          })),
        );
        if (c.mode === 'standard') {
          coefficient = coefficient.mul(v.pow(-K.weight(w0)));
        }
        return { word: target, coefficient };
      });
      const d = H.element(expected),
        dp = H.element(
          expected.map(({ word, coefficient }) => {
            let value = new P(
              coefficient.terms.map((t) => ({
                coefficient: t.coefficient,
                powers: t.powers.map(([s, e]) => [s, -e] as const),
              })),
            );
            if ((w.length + word.length) % 2 !== 0) {
              value = value.neg();
            }
            if (c.mode === 'standard') {
              value = value.mul(v.pow(-2 * K.weight(word)));
            }
            return { word, coefficient: value };
          }),
        );
      expect(K.basis(w, 'd').equals(d)).toBe(true);
      expect(K.basis(w, 'dprime').equals(dp)).toBe(true);
      expect(K.basis(w, 'd')).toBe(K.basis(w, 'd'));
      expect(K.normalizedCoefficient(w, w, 'd').equals(1)).toBe(true);
      expect(K.normalizedCoefficient(w, w, 'dprime').equals(1)).toBe(true);
      count++;
    }
  }
  expect(count).toBe(536);
}, 30000);

it('pins A1 formulas and the inverse-word correction in the native A2 labels', () => {
  const K = example(new Coxeter('A', 1), [1]),
    H = K.algebra,
    T = H.generator(0);
  expect(K.basis([], 'd').equals(H.one.add(T))).toBe(true);
  expect(K.basis([], 'dprime').equals(H.one.sub(T.scale(v.pow(-2))))).toBe(true);
  expect(K.basis([0], 'd').equals(T.scale(v.pow(-1)))).toBe(true);
  const A = example(new Coxeter('A', 2), [1, 1]),
    L = A.algebra;
  expect(L.trace(A.basis([0, 1], 'c').mul(A.basis([0, 1], 'd'))).isZero).toBe(true);
  expect(L.trace(A.basis([0, 1], 'c').mul(A.basis([1, 0], 'd'))).equals(1)).toBe(true);
  expect(A.dualBasis([0, 1], 'c')).toBe(A.basis([1, 0], 'd'));
  expect(A.dualBasis([0, 1], 'd')).toBe(A.basis([1, 0], 'c'));
});

it('has exact canonical-trace delta pairings in rank two and three with unequal weights', () => {
  const examples = [
    example(new Coxeter('A', 2), [1, 1]),
    example(new Coxeter('B', 2), [1, 2]),
    example(new Coxeter('G', 2), [2, 1], 'normalized'),
    example(new Coxeter('A', 3), [1, 1, 1], 'normalized'),
    example(new Coxeter('B', 3), [2, 1, 1]),
  ];
  for (const K of examples) {
    const words = api.allwords(K.algebra.group);
    for (const family of ['c', 'cprime'] as const) {
      const basis = words.map((w) => K.basis(w, family));
      const dual = words.map((w) => K.dualBasis(w, family));
      for (let i = 0; i < words.length; i++) {
        for (let j = 0; j < words.length; j++) {
          const expected = P.of(Number(i === j));
          expect(K.algebra.tracePairing(basis[i], dual[j])).toEqual(expected);
          expect(K.algebra.tracePairing(dual[j], basis[i])).toEqual(expected);
          if (K.algebra.group.N <= 4) {
            expect(basis[i].mul(dual[j]).coefficient([])).toEqual(expected);
          }
        }
      }
    }
  }
}, 30000);

it('matches the two native B2 dual-basis examples with exact Laurent coefficients', () => {
  const K = example(new Coxeter('B', 2), [1, 1]),
    H = K.algebra;
  const inverse = [
    { word: [0], coefficient: v },
    { word: [0, 1], coefficient: v.pow(2).neg() },
    { word: [1, 0], coefficient: v.pow(2).neg() },
    { word: [0, 1, 0], coefficient: v.pow(3) },
    { word: [1, 0, 1], coefficient: v.pow(3) },
    { word: [0, 1, 0, 1], coefficient: v.pow(4).neg() },
  ];
  expect(K.expand(inverse, 'd').equals(H.generator(0))).toBe(true);
  const first = v
    .add(v.pow(-1).mul(2))
    .sub(v.pow(-5).mul(5))
    .sub(v.pow(-7).mul(9))
    .sub(v.pow(-9).mul(8))
    .sub(v.pow(-11).mul(4))
    .sub(v.pow(-13));
  const second = v.pow(2).add(2).add(v.pow(-2));
  expect(
    K.basis([0], 'dprime')
      .pow(3)
      .equals(
        K.expand(
          [
            { word: [], coefficient: first },
            { word: [0], coefficient: second },
          ],
          'dprime',
        ),
      ),
  ).toBe(true);
});

it('round-trips all four bases with general exact coefficients and increasing dual pivots', () => {
  for (const mode of ['standard', 'normalized'] as const) {
    for (const [W, weights] of [
      [new Coxeter('B', 2), [1, 3]],
      [new Coxeter('A', 3), [2, 2, 2]],
    ] as const) {
      const K = example(W, weights, mode),
        H = K.algebra;
      const words = api.allwords(W);
      const x = P.variable('x').add(new api.Rational(2n ** 85n, 7n));
      const h = H.element(
        words.map((word, i) => ({ word, coefficient: x.mul(i + 1).add(v.pow(-i)) })),
      );
      for (const family of ['cprime', 'c', 'd', 'dprime'] as const) {
        const terms = K.coordinates(h, family);
        expect(K.expand(terms, family).equals(h)).toBe(true);
        expect(Object.isFrozen(terms) && terms.every(Object.isFrozen)).toBe(true);
        const lengths = terms.map((t) => t.word.length);
        expect(lengths).toEqual(
          [...lengths].sort((a, b) => (family.startsWith('d') ? a - b : b - a)),
        );
        for (const target of ['cprime', 'c', 'd', 'dprime'] as const) {
          const expanded = K.expand(K.coordinates(K.expand(terms, family), target), target);
          expect(expanded.equals(h)).toBe(true);
        }
      }
      const s = K.basis([0], 'dprime'),
        t = K.basis([1], 'd');
      expect(K.expand(K.coordinates(s.mul(t), 'd'), 'd').equals(s.mul(t))).toBe(true);
    }
  }
}, 30000);

it('preserves transported generators and tensor-product duals with independent weights', () => {
  const A = new Coxeter('A', 2),
    B = new Coxeter('A', 1);
  const W = new Coxeter(blockDiagonal(A.cartan, B.cartan)),
    order = [2, 0, 1];
  const V = new Coxeter(order.map((i) => order.map((j) => W.cartan[i][j])));
  const K = example(W, [1, 1, 3]),
    L = example(V, [3, 1, 1]);
  const words = api.allwords(W);
  for (const w of words) {
    for (const family of ['d', 'dprime'] as const) {
      const image = L.basis(
        w.map((s) => order.indexOf(s)),
        family,
      );
      const expected = L.algebra.element(
        K.basis(w, family).terms.map((t) => ({
          word: t.word.map((s) => order.indexOf(s)),
          coefficient: t.coefficient,
        })),
      );
      expect(image.equals(expected)).toBe(true);
    }
  }
  const X = example(A, [1, 1]),
    Y = example(B, [3]);
  for (const family of ['c', 'cprime', 'd', 'dprime'] as const) {
    const first = K.algebra.element(X.basis([0, 1], family).terms);
    const second = K.algebra.element(
      Y.basis([0], family).terms.map((t) => ({
        word: t.word.map((s) => s + 2),
        coefficient: t.coefficient,
      })),
    );
    expect(K.basis([0, 1, 2], family).equals(first.mul(second))).toBe(true);
  }
});

it('builds longest-index duals lazily in E8 and treats the empty diagram as the unit', () => {
  const W = new Coxeter('E', 8),
    K = example(
      W,
      W.rank.map(() => 1),
    );
  const w0 = W.permtoword(api.longestperm(W));
  const enumeration = vi.spyOn(coxeter, 'allwords').mockImplementation(() => {
    throw new Error('Enumeration');
  });
  const cp = vi.spyOn(KazhdanLusztigBasis.prototype, 'basis');
  try {
    for (const family of ['d', 'dprime'] as const) {
      expect(K.basis(w0, family).equals(K.normalizedBasis(w0))).toBe(true);
      expect(K.basis(w0, family).terms).toHaveLength(1);
      expect(K.normalizedCoefficient([], w0, family).isZero).toBe(true);
    }
    expect(
      cp.mock.calls.every(
        ([word, family]) => family === 'd' || family === 'dprime' || word.length === 0,
      ),
    ).toBe(true);
    expect(enumeration).not.toHaveBeenCalled();
  } finally {
    cp.mockRestore();
    enumeration.mockRestore();
  }
  const U = example(new Coxeter([]), []);
  for (const family of ['d', 'dprime'] as const) {
    expect(U.basis([], family).equals(1)).toBe(true);
    expect(U.algebra.tracePairing(U.basis([], family), U.dualBasis([], family)).equals(1)).toBe(
      true,
    );
  }
});
