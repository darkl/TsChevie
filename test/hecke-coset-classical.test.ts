import { expect, it } from 'vitest';
import { Coxeter } from '../src/coxeter/Coxeter.js';
import { spets } from '../src/rootdata/RootDatumCoset.js';
import { HeckeAlgebra } from '../src/hecke/HeckeAlgebra.js';
import { MultivariateLaurentPolynomial as P } from '../src/algebra/MultivariateLaurentPolynomial.js';
import { heckeCosetTable } from '../src/hecke/index.js';
import { typeBCharacterEvaluator } from '../src/hecke/characters/TypeBCharacterValues.js';

const v = P.variable('v'),
  q = v.pow(2);

it('uses the preferred 2A2 full-twist root on both explicit branches', async () => {
  const W = new Coxeter('A', 2),
    F = spets(W.datum, [1, 0]),
    H = new HeckeAlgebra(W, q);
  const positive = await heckeCosetTable(H, F, { rootParameter: v });
  const negative = await heckeCosetTable(H, F, { rootParameter: v.neg() });
  // Direct expansion of the pinned 2A formula in the ordered classes 111,21,3.
  const expected = [
    [P.of(-1), P.of(1), P.of(-1)],
    [v.pow(3).neg().mul(2), P.of(0), v],
    [v.pow(6), P.of(1), v.pow(2)],
  ];
  for (let i = 0; i < 3; i++) {
    const E = positive.extension(i);
    expect(E.row.ordinaryIndex).toBe(BigInt(i));
    for (let j = 0; j < 3; j++) {
      expect(positive.value(i, j).equals(expected[i][j])).toBe(true);
      const sign = i === 1 ? -1 : 1;
      expect(negative.value(i, j).equals(expected[i][j].mul(sign))).toBe(true);
    }
    const M = await E.model();
    for (const c of positive.ordinary.columns()) {
      expect(M.traceCoset(c.word).equals(positive.value(i, c.index))).toBe(true);
    }
    const s = H.generator(0);
    expect(E.trace(s.mul(s)).equals(E.trace(s).mul(q.sub(1)).add(E.trace([]).mul(q)))).toBe(true);
    expect(M.traceCoset(s.mul(s)).equals(E.trace(s.mul(s)))).toBe(true);
  }
  const N = positive.extension(1).normalizations[0];
  expect(N.fullTwistExponent).toBe(3n);
  expect(N.preferredSign).toBe(-1);
  expect(N.normalizingScalar.equals(v.pow(3))).toBe(true);
});

it('cancels a nonmonomial common factor in the chosen normalized basis', async () => {
  const W = new Coxeter('A', 2),
    F = spets(W.datum, [1, 0]),
    c = P.variable('c').add(1);
  const H = new HeckeAlgebra(
    W,
    W.rank.map(() => [c.mul(q), c.neg()] as const),
  );
  const T = await heckeCosetTable(H, F),
    M = await T.extension(1).model();
  expect(T.value(1, 2).equals(c.mul(v))).toBe(true);
  expect(M.traceCoset([1]).equals(c.mul(v))).toBe(true);
  expect(M.traceCoset([]).isZero).toBe(true);
});

it.each([4, 5])('matches every native 2D%i polynomial restriction value', async (n) => {
  const W = new Coxeter('D', n),
    F = spets(W.datum, [1, 0, ...W.rank.slice(2)]),
    a = P.variable('a'),
    b = P.variable('b');
  const T = await heckeCosetTable(
    new HeckeAlgebra(
      W,
      W.rank.map(() => [a, b] as const),
    ),
    F,
  );
  const entry = typeBCharacterEvaluator([P.of(1), P.of(-1)], [a, b]);
  for (const row of T.ordinary.rows()) {
    for (const column of T.ordinary.columns()) {
      if (row.parameter.family !== '2D' || column.parameter.family !== '2D') {
        throw Error('2D');
      }
      expect(
        T.value(row.index, column.index).equals(
          entry(row.parameter.bipartition, column.parameter.bipartition),
        ),
      ).toBe(true);
    }
  }
  const row = [...T.ordinary.rows()].find((r) => r.degree > 1n && r.degree < 10n)!;
  const E = T.extension(row.index),
    M = await E.model();
  for (const word of [[], [0], [0, 2, 1], [1, 0, 2, 3, 2]]) {
    expect(M.traceCoset(word).equals(E.trace(word))).toBe(true);
  }
});

it('keeps singular 2D trace and matrix specializations without asserting irreducibility', async () => {
  const W = new Coxeter('D', 4),
    F = spets(W.datum, [1, 0, 2, 3]);
  for (const roots of [
    [0, 0],
    [0, -1],
    [1, 1],
  ] as const) {
    const T = await heckeCosetTable(
      new HeckeAlgebra(
        W,
        W.rank.map(() => roots),
      ),
      F,
    );
    const row = [...T.ordinary.rows()].find((r) => r.degree === 4n)!;
    const E = T.extension(row.index),
      M = await E.model();
    for (const word of [[], [0], [1, 2, 1], [0, 2, 3]]) {
      expect(M.traceCoset(word).equals(E.trace(word))).toBe(true);
    }
  }
});

it('requires explicit available normalization roots and rejects inconsistent parameters', async () => {
  const W = new Coxeter('A', 2),
    F = spets(W.datum, [1, 0]);
  const T = await heckeCosetTable(new HeckeAlgebra(W), F);
  expect(() => T.extension(1)).toThrow(/rootParameter|square root/);
  expect(T.extension(2).trace([]).toString()).toBe('1');
  const invalid = await heckeCosetTable(new HeckeAlgebra(W, q), F, { rootParameter: v.add(1) });
  expect(() => invalid.extension(1)).toThrow(/square/);
  const A1 = new Coxeter([
    [2, 0],
    [0, 2],
  ]);
  await expect(
    heckeCosetTable(
      new HeckeAlgebra(A1, [
        [q, -1],
        [v, -1],
      ]),
      spets(A1.datum, [1, 0]),
    ),
  ).rejects.toThrow(/invariant/);
  await expect(
    heckeCosetTable(new HeckeAlgebra(W, q), spets(new Coxeter('A', 3).datum)),
  ).rejects.toThrow(/Cartan|same based/);
});

it('retains even full-twist normalization at Q=-1 without choosing sqrt(Q)', async () => {
  const W = new Coxeter('A', 3),
    T = await heckeCosetTable(new HeckeAlgebra(W, -1), spets(W.datum, [2, 1, 0]));
  const row = T.rowIndex({ family: '2A', parameter: { family: 'A', partition: [2, 2] } }),
    E = T.extension(row),
    M = await E.model();
  expect(E.normalizations[0].fullTwistExponent).toBe(6n);
  expect(E.normalizations[0].normalizingScalar.toString()).toBe('-1');
  for (const c of T.columns()) {
    expect(M.traceCoset(c.word).equals(T.value(row, c.index))).toBe(true);
  }
  for (let j = 0; j < M.dimension; j++) {
    let total = P.of(0);
    for (const a of M.phiColumn(j)) {
      for (const b of M.phiColumn(a.row)) {
        if (b.row === j) {
          total = total.add(a.coefficient.mul(b.coefficient));
        }
      }
    }
    expect(total.toString()).toBe('1');
  }
});

it('separates physical roots from preferred signs in independent component cycles', async () => {
  const W = new Coxeter([
    [2, -1, 0, 0],
    [-1, 2, 0, 0],
    [0, 0, 2, -1],
    [0, 0, -1, 2],
  ]);
  const a = P.variable('a'),
    b = P.variable('b'),
    x = P.variable('x'),
    y = P.variable('y');
  const roots = [
    [a.pow(2), b.pow(2).neg()],
    [a.pow(2), b.pow(2).neg()],
    [x.pow(2), y.pow(2).neg()],
    [x.pow(2), y.pow(2).neg()],
  ] as const;
  const T = await heckeCosetTable(new HeckeAlgebra(W, roots), spets(W.datum, [1, 0, 3, 2]), {
    factors: [{ rootParameter: a.mul(b) }, { rootParameter: x.mul(y).neg() }],
  });
  const E = T.extension([1, 1]),
    M = await E.model();
  expect(E.normalizations.map((n) => n.preferredSign)).toEqual([-1, -1]);
  expect(E.normalizations.map((n) => n.rootParameter?.toString())).toEqual(['a*b', '-x*y']);
  expect(E.trace([1, 3]).equals(a.mul(b).mul(x).mul(y).neg())).toBe(true);
  expect(M.traceCoset([1, 3]).equals(E.trace([1, 3]))).toBe(true);
});
