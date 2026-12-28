import { expect, it } from 'vitest';
import * as api from '../src/index.js';
import {
  heckeRepresentation,
  evenSignedRepresentation,
} from '../src/hecke/representation/index.js';
import { readFixture } from './fixtures/FixtureIO.ts';
import { signedHeckeParent } from './fixtures/HeckeSourceReference.ts';
import type { HeckeDOracleCase } from './fixtures/verify-hecke-type-d-characters.ts';
import { checkGraphRelations } from './fixtures/HeckeGraphRelations.ts';
import { blockDiagonal } from '../src/algebra/Matrix.js';

const { Coxeter, HeckeAlgebra, MultivariateLaurentPolynomial: P } = api;
const a = P.variable('a'),
  b = P.variable('b');
const fixture = readFixture(
  'hecke-type-d-characters.json',
  new URL('./fixtures/oracles/hecke-type-d-characters.json', import.meta.url),
);
function reference(name: string): HeckeDOracleCase {
  const result = fixture.cases.find((c) => c.name === name);
  if (result === undefined) {
    throw new Error('Missing ' + name);
  }
  return result;
}
function parent(W: api.Coxeter): api.HeckeAlgebra {
  return new HeckeAlgebra(
    W,
    W.rank.map(() => [a, b] as const),
  );
}

it('ranks every native D4 to D8 label and dimension, with both signs in place', async () => {
  for (const c of fixture.cases.filter((c) => c.name.endsWith('-equal'))) {
    const H = signedHeckeParent(api, c);
    let sum = 0n;
    for (const [i, label] of c.rowLabels.entries()) {
      const R = await heckeRepresentation(H, BigInt(i));
      expect(R.kind).toBe('evenSigned');
      expect(R.index).toBe(BigInt(i));
      expect(R.label).toBe(label);
      expect(R.parameter).toEqual({ family: 'D', ...c.rowParameters[i] });
      expect(R.dimension).toBe(Number(c.groupValues[i][0]));
      sum += BigInt(R.dimension) ** 2n;
    }
    expect(sum).toBe(BigInt(c.order));
  }
});

it('matches each ordered class trace from the pinned polynomials, including singular D4', async () => {
  let count = 0;
  for (const c of fixture.cases.filter((c) => c.rank === 4 || c.rank === 5)) {
    const H = signedHeckeParent(api, c);
    for (const [i, label] of c.rowLabels.entries()) {
      const R = await heckeRepresentation(H, [i]);
      expect(R.label).toBe(label);
      const ch = R.character();
      expect(ch.matrixColumns).toBeUndefined();
      expect(ch.constituents).toEqual([i]);
      expect(ch.values.map((x) => x.toCanonical(c.variables))).toEqual(c.values[i]);
      count += ch.values.length;
    }
  }
  expect(count).toBe(2000);
}, 30000);

it('verifies the D6 split generators, both fork ends and every oriented class pair', async () => {
  const c = reference('D6-general');
  const H = signedHeckeParent(api, c);
  const rows = ['21+', '21-'].map((label) => c.rowLabels.indexOf(label));
  const [plus, minus] = await Promise.all(rows.map((i) => heckeRepresentation(H, i)));
  for (const R of [plus, minus]) {
    expect(R.dimension).toBe(40);
    checkGraphRelations(R, ['0,2', '1,2', '2,3', '3,4', '4,5']);
    for (const [j, label] of c.columnLabels.entries()) {
      if (/[+-]$/.test(label)) {
        expect(R.trace(c.classWords[j]).toCanonical(c.variables)).toEqual(
          c.values[Number(R.index)][j],
        );
      }
    }
  }
  for (const s of H.group.rank) {
    for (const j of [0, 7, 39]) {
      expect(plus.column([s], j)).toEqual(minus.column([s < 2 ? 1 - s : s], j));
    }
  }
}, 30000);

it('folds both D6 shape 21 rows with nontrivial internal tableaux at Weyl roots', async () => {
  const c = reference('D6-equal');
  const H = new HeckeAlgebra(new Coxeter(c.cartan), 1);
  for (const label of ['21+', '21-']) {
    const row = c.rowLabels.indexOf(label);
    const R = await heckeRepresentation(H, row);
    expect(c.classWords.map((word) => String(R.trace(word)))).toEqual(c.groupValues[row]);
  }
});

it('reconstructs both D8 split orientations, including a 140-dimensional lattice', async () => {
  const c = reference('D8-equal');
  const H = signedHeckeParent(api, c);
  for (const label of ['4+', '4-', '22-']) {
    const row = c.rowLabels.indexOf(label);
    const R = await heckeRepresentation(H, row);
    expect(R.dimension).toBe(label === '22-' ? 140 : 35);
    let checked = 0;
    for (const [j, name] of c.columnLabels.entries()) {
      if (/[+-]$/.test(name) && (label !== '22-' || name.startsWith('2222'))) {
        expect(R.trace(c.classWords[j]).toCanonical(c.variables)).toEqual(c.values[row][j]);
        checked++;
      }
    }
    expect(checked).toBe(label === '22-' ? 2 : 10);
  }
}, 30000);

it('locates the trivial S4 line at the correct fork independently of a table', () => {
  const H = new HeckeAlgebra(new Coxeter('D', 4), 1);
  const words = api.allwords(new Coxeter('A', 3));
  expect(words).toHaveLength(24);
  for (const sign of [0, 1] as const) {
    const R = evenSignedRepresentation(H, [[2], [2]], sign);
    for (const end of [0, 1]) {
      const frame = [end, 2, 3];
      const sum = words.reduce((x, w) => x.add(R.trace(w.map((i) => frame[i]))), P.of(0));
      expect(sum.equals(end === sign ? 24 : 0)).toBe(true);
    }
  }
});

it('folds single D36 columns beyond dense array limits at opposite roots', async () => {
  const W = new Coxeter('D', 36);
  const H = new HeckeAlgebra(
    W,
    W.rank.map(() => [a, a.neg()] as const),
  );
  const last = 4537567650 - 1; // binomial(36,18)/2 − 1
  const bonds = ['0,2', ...W.rank.slice(2).map((t) => [t - 1, t].join(','))];
  for (const sign of [0, 1]) {
    const R = await heckeRepresentation(H, BigInt(sign));
    expect(R.dimension).toBe(last + 1);
    expect(R.trace([]).equals(last + 1)).toBe(true);
    expect(R.column([0, 1, 3], last)).toEqual([{ row: last, coefficient: a.pow(3) }]);
    checkGraphRelations(R, bonds, [0, last]);
    expect(() => R.generator(0)).toThrow(/array length/);
  }
});

it('restricts the B action with fork U T1 U on an arbitrarily transported D frame', async () => {
  const W = new Coxeter('D', 5);
  const order = [4, 1, 3, 0, 2];
  const H = parent(new Coxeter(order.map((i) => order.map((j) => W.cartan[i][j]))));
  const frame = H.group.cartantype[0][1];
  const pair = [
    [1, 1],
    [2, 1],
  ] as const;
  const K = new HeckeAlgebra(
    new Coxeter('B', 5),
    W.rank.map((s) => (s === 0 ? ([1, -1] as const) : ([a, b] as const))),
  );
  const B = api.bipartitionRepresentation(K, pair);
  const R = evenSignedRepresentation(H, [pair[1], pair[0]]);
  expect(R.label).toBe('11.21');
  const i = api.heckeCharacterTable(H).rowLabels.indexOf(R.label);
  const indexed = await heckeRepresentation(H, i);
  for (const [s, ambient] of frame.entries()) {
    for (let j = 0; j < B.dimension; j++) {
      const expected = B.column(s === 0 ? [0, 1, 0] : [s], j);
      expect(R.column([ambient], j)).toEqual(expected);
      expect(indexed.column([ambient], j)).toEqual(expected);
    }
  }
  checkGraphRelations(
    R,
    H.group.rank.flatMap((t) =>
      H.group.rank.filter((s) => s < t && H.group.cartan[t][s] !== 0).map((s) => s + ',' + t),
    ),
  );
  expect(R.character().constituents).toEqual([i]);
});

it('matches the split D4 traces after a fork transport, including either zero root', async () => {
  const W = new Coxeter('D', 4);
  const order = [3, 2, 0, 1];
  const V = new Coxeter(order.map((i) => order.map((j) => W.cartan[i][j])));
  for (const [x, y] of [
    [a, b],
    [a, P.of(0)],
    [P.of(0), b],
    [a, a],
    [P.of(0), P.of(0)],
    [a, a.neg()],
  ] as const) {
    const H = new HeckeAlgebra(
      V,
      V.rank.map(() => [x, y] as const),
    );
    const table = api.heckeCharacterTable(H);
    for (const shape of [[2], [1, 1]]) {
      const positive = evenSignedRepresentation(H, [shape, shape], 0);
      const negative = evenSignedRepresentation(H, [shape, shape], 1);
      expect(positive.dimension).toBe(3);
      const d = x.sub(y);
      for (const [end, sign] of [
        [0, 1],
        [1, -1],
      ] as const) {
        for (const [cycle, difference] of [
          ['22', d.pow(2)],
          ['4', d.mul(shape.length === 1 ? x.pow(2) : y.pow(2).neg())],
        ] as const) {
          const w = table.classWords[table.columnLabels.indexOf(cycle + (end === 0 ? '+' : '-'))];
          expect(w[0]).toBe(V.cartantype[0][1][end]);
          expect(positive.trace(w).sub(negative.trace(w))).toEqual(difference.mul(sign));
        }
      }
      for (const R of [positive, negative]) {
        checkGraphRelations(R, ['0,1', '1,2', '1,3']);
        expect(R.character().values).toEqual(table.values[table.rowLabels.indexOf(R.label)]);
      }
    }
  }
});

it('uses A1 products and A3 at low ranks and preserves split factors in products', async () => {
  const unit = new Coxeter('A', 1);
  const D = new Coxeter('D', 4);
  for (const [n, kind] of [
    [2, 'product'],
    [3, 'specht'],
  ] as const) {
    const H = parent(new Coxeter('D', n));
    expect((await heckeRepresentation(H, 0)).kind).toBe(kind);
    expect(() => evenSignedRepresentation(H, [[], [n]])).toThrow(/type D/);
  }
  const H = parent(new Coxeter(blockDiagonal(D.cartan, unit.cartan)));
  const M = await heckeRepresentation(H, [7, 1]);
  expect(M.label).toBe('2+,2');
  expect(M.character().constituents).toEqual([15]);
  expect(M.trace([0, 3, 4])).toEqual(
    M.matrix([0, 3, 4]).reduce((x, row, j) => x.add(row[j]), P.of(0)),
  );
  const K = parent(D);
  expect(() => evenSignedRepresentation(K, [[2], [2]])).toThrow(/split/);
  expect(() => evenSignedRepresentation(K, [[1], [3]], 0)).toThrow(/split/);
  expect(() => evenSignedRepresentation(K, [[1], [2]])).toThrow(/rank/);
  await expect(heckeRepresentation(K, 13)).rejects.toThrow(RangeError);
});
