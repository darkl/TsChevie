import { expect, it } from 'vitest';
import { Coxeter, longestperm } from '../src/coxeter/Coxeter.js';
import { multiply } from '../src/algebra/Matrix.js';
import { spets } from '../src/rootdata/RootDatumCoset.js';
import { weylCosetTable } from '../src/hecke/weyl/index.js';

it.each([
  [4, [2, 0, 3, 1], [1, 0, 2, 3]],
  [4, [2, 0, 3, 1], [1, 3, 2, 0]],
  [4, [1, 3, 0, 2], [3, 0, 2, 1]],
] as const)(
  'transports simultaneous native D%i row and class labels',
  async (n, order, diagram) => {
    const D = new Coxeter('D', n),
      G = new Coxeter(order.map((i) => order.map((j) => D.cartan[i][j])));
    const T = await weylCosetTable(
      spets(
        G.datum,
        order.map((i) => order.indexOf(diagram[i])),
      ),
    );
    const reference = await weylCosetTable(spets(D.datum, diagram));
    expect([...T.rows()].map((r) => r.label)).toEqual([...reference.rows()].map((r) => r.label));
    expect([...T.columns()].map((c) => c.label)).toEqual(
      [...reference.columns()].map((c) => c.label),
    );
    for (const c of T.columns()) {
      expect(reference.classOf(c.word.map((s) => order[s]))).toBe(c.index);
      for (const row of T.rows()) {
        expect(T.value(row.index, c.index)).toBe(reference.value(row.index, c.index));
      }
    }
  },
);

it('anchors every native E6 coset column to the independent reflection action', async () => {
  const W = new Coxeter('E', 6),
    w0 = longestperm(W),
    F = spets(
      W.datum,
      w0.slice(0, 6).map((r) => r - W.N),
    );
  const T = await weylCosetTable(F),
    longest = W.permtoword(w0);
  for (const c of T.columns()) {
    expect(T.characters.ordinary.classOf([...c.word, ...longest])).toBe(c.index);
    const M = multiply(W.wordtomat(c.word), F.F);
    expect(T.value(3, c.index)).toBe(BigInt(M.reduce((sum, row, i) => sum + row[i], 0)));
  }
});

it('keeps huge product axes entrywise and preserves split D2/D3 conventions', async () => {
  const T = await weylCosetTable(
    spets(
      new Coxeter(
        Array.from({ length: 60 }, (_, i) =>
          Array.from({ length: 60 }, (_, j) => (i === j ? 2 : 0)),
        ),
      ).datum,
    ),
  );
  expect(T.size).toBe(2n ** 60n);
  const index = 2n ** 59n + 1n,
    c = T.column(index),
    r = T.row(index);
  expect(T.classOf(c.word)).toBe(index);
  expect(T.classIndex(c.parameter)).toBe(index);
  expect(T.rowIndex(r.parameter)).toBe(index);
  expect(T.value(index, index) === 1n || T.value(index, index) === -1n).toBe(true);
  expect((await T.power(index, 2)).index).toBe(0n);
  for (const n of [2, 3]) {
    const W = new Coxeter('D', n),
      C = await weylCosetTable(spets(W.datum, [1, 0, ...W.rank.slice(2)]));
    expect(C.size).toBe(BigInt(n === 2 ? 2 : 5));
    for (const c of C.columns()) {
      expect(C.classOf(c.word)).toBe(c.index);
    }
  }
});

it('does not materialize a high-rank D catalog to select native labels', async () => {
  const W = new Coxeter('D', 24),
    T = await weylCosetTable(spets(W.datum, [1, 0, ...W.rank.slice(2)]));
  const row = T.row(T.size - 1n),
    column = T.column(T.size - 1n);
  expect(row.label).toBe('(24).');
  expect(column.label).toBe('.(24)');
  expect(row.degree).toBe(1n);
  expect(T.value(row.index, column.index)).toBe(1n);
  expect(T.classOf(column.word)).toBe(column.index);
  const squared = await T.power(column.index, 2);
  expect(squared.table.column(squared.index).parameter).toEqual({
    family: 'split',
    parameter: { family: 'D', bipartition: [[], [12, 12]] },
  });
  expect(Object.isFrozen(column.parameter)).toBe(true);
  if (column.parameter.family !== '2D') {
    throw Error('2D');
  }
  expect(Object.isFrozen(column.parameter.bipartition[0])).toBe(true);
  expect(() => T.classOf(Array<number>(1))).toThrow(/generator/);
});
