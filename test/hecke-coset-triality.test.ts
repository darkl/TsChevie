import { expect, it } from 'vitest';
import { Coxeter } from '../src/coxeter/Coxeter.js';
import { blockDiagonal } from '../src/algebra/Matrix.js';
import { spets } from '../src/rootdata/RootDatumCoset.js';
import { HeckeAlgebra } from '../src/hecke/HeckeAlgebra.js';
import { MultivariateLaurentPolynomial as P } from '../src/algebra/MultivariateLaurentPolynomial.js';
import { heckeCosetTable } from '../src/hecke/index.js';
import { checkHeckeCosetRelations } from './fixtures/HeckeCosetRelations.ts';
import { heckeCosetTrialitySource } from './fixtures/HeckeCosetSource.ts';

const v = P.variable('v'),
  fixture = heckeCosetTrialitySource();
function expected(i: number, j: number, a: P, b: P): P {
  const polynomial = fixture.normalized[i][j],
    length = fixture.classWords[j].length;
  return polynomial.coefficients.reduce((value, c, k) => {
    const power = k + polynomial.valuation;
    if (BigInt(c) === 0n) {
      return value;
    }
    expect(power >= 0 && power <= length).toBe(true);
    return value.add(
      a
        .pow(power)
        .mul(b.neg().pow(length - power))
        .mul(BigInt(c)),
    );
  }, P.of(0));
}
it.each([
  [
    [0, 1, 2, 3],
    [1, 3, 2, 0],
  ],
  [
    [0, 1, 2, 3],
    [3, 0, 2, 1],
  ],
  [
    [2, 0, 3, 1],
    [1, 3, 2, 0],
  ],
] as const)(
  'matches every pinned row and actual matrix under transported triality %j %j',
  async (order, diagram) => {
    const D = new Coxeter('D', 4),
      W = new Coxeter(order.map((i) => order.map((j) => D.cartan[i][j])));
    const theta = order.map((i) => order.indexOf(diagram[i]));
    const T = await heckeCosetTable(new HeckeAlgebra(W, v.pow(2)), spets(W.datum, theta), {
      rootParameter: v,
    });
    expect(T.size).toBe(7n);
    expect([...T.columns()].map((c) => c.label)).toEqual(fixture.columnLabels);
    for (const row of T.rows()) {
      const i = Number(row.index),
        E = T.extension(i),
        M = await E.model();
      expect(row.degree).toBe(BigInt(fixture.dimensions[i]));
      if (row.parameter.family !== '3D4' || row.parameter.kind !== 'character') {
        throw Error('triality row');
      }
      expect(row.parameter.bipartition).toEqual(fixture.rowBipartitions[i]);
      expect(E.normalizations[0].family).toBe('3D4');
      expect(E.normalizations[0].preferredSign).toBe(1);
      expect(M.character().constituents).toEqual([Number(row.ordinaryIndex)]);
      checkHeckeCosetRelations(M, theta, 3);
      for (const c of T.columns()) {
        const value = expected(i, Number(c.index), v.pow(2), P.of(-1));
        expect(T.value(i, c.index).equals(value)).toBe(true);
        expect(M.traceCoset(c.word).equals(value)).toBe(true);
        expect(T.trace(i, c.word).equals(value)).toBe(true);
        expect(value.evaluate({ v: 1 }).equals(T.ordinary.value(i, c.index))).toBe(true);
      }
      const written = [0, 1, 2, 3, 2, 0, 1, 2, 3];
      expect(M.traceCoset(written).equals(E.trace(written))).toBe(true);
    }
  },
  15000,
);

it('keeps all 49 traces homogeneous over independent roots without requiring a model root', async () => {
  const W = new Coxeter('D', 4),
    F = spets(W.datum, [1, 3, 2, 0]);
  const a = P.variable('a'),
    b = P.variable('b');
  const T = await heckeCosetTable(
    new HeckeAlgebra(
      W,
      W.rank.map(() => [a, b] as const),
    ),
    F,
  );
  expect([...T.rows()].map((r) => r.ordinaryIndex)).toEqual(fixture.restrictions.map(BigInt));
  expect([...T.columns()].map((c) => c.word)).toEqual(fixture.classWords);
  for (let i = 0; i < 7; i++) {
    for (let j = 0; j < 7; j++) {
      expect(T.value(i, j).equals(expected(i, j, a, b))).toBe(true);
    }
  }
  await expect(T.extension(2).model()).rejects.toThrow(/rootParameter|square root/);
  for (const i of [0, 1]) {
    const M = await T.extension(i).model();
    checkHeckeCosetRelations(M, [1, 3, 2, 0], 3);
  }
  await expect(
    heckeCosetTable(new HeckeAlgebra(W, v.pow(2)), F, { rootParameter: v.add(1) }),
  ).rejects.toThrow(/square/);
});

it('preserves the preferred triality extension on both physical root choices', async () => {
  const W = new Coxeter('D', 4),
    F = spets(W.datum, [1, 3, 2, 0]);
  const u = P.variable('u').add(1),
    w = P.variable('w'),
    a = u.pow(2),
    b = w.pow(2).neg();
  const H = new HeckeAlgebra(
    W,
    W.rank.map(() => [a, b] as const),
  );
  for (const root of [u.mul(w), u.mul(w).neg()]) {
    const T = await heckeCosetTable(H, F, { rootParameter: root });
    for (let i = 0; i < 7; i++) {
      const E = T.extension(i),
        M = await E.model();
      expect(E.normalizations[0].rootParameter?.equals(root)).toBe(true);
      checkHeckeCosetRelations(M, [1, 3, 2, 0], 3);
      for (let j = 0; j < 7; j++) {
        expect(M.traceCoset(T.column(j).word).equals(expected(i, j, a, b))).toBe(true);
      }
    }
  }
});

it('retains polynomial zero-root specializations without claiming irreducibility', async () => {
  const W = new Coxeter('D', 4),
    F = spets(W.datum, [1, 3, 2, 0]);
  for (const roots of [
    [0, 0],
    [0, -1],
    [1, 0],
  ] as const) {
    const T = await heckeCosetTable(
      new HeckeAlgebra(
        W,
        W.rank.map(() => roots),
      ),
      F,
    );
    for (let i = 0; i < 7; i++) {
      const M = await T.extension(i).model();
      checkHeckeCosetRelations(M, [1, 3, 2, 0], 3);
      for (let j = 0; j < 7; j++) {
        expect(M.traceCoset(T.column(j).word).equals(T.value(i, j))).toBe(true);
      }
    }
  }
});

it('contracts component cycles whose return action is triality', async () => {
  const D = new Coxeter('D', 4),
    W = new Coxeter(blockDiagonal(D.cartan, D.cartan));
  const theta = [4, 5, 6, 7, 1, 3, 2, 0],
    H = new HeckeAlgebra(W, v.pow(2));
  const T = await heckeCosetTable(H, spets(W.datum, theta), { factors: [{ rootParameter: v }] });
  const local = await heckeCosetTable(new HeckeAlgebra(D, v.pow(2)), spets(D.datum, [1, 3, 2, 0]), {
    rootParameter: v,
  });
  expect(T.size).toBe(7n);
  const E = T.extension(6),
    M = await E.model(),
    word = [0, 4, 2, 6];
  expect(M.dimension).toBe(64);
  expect(E.trace(word).equals(local.trace(6, [0, 2, 0, 2]))).toBe(true);
  expect(M.traceCoset(word).equals(E.trace(word))).toBe(true);
  checkHeckeCosetRelations(M, theta, 6);
});
