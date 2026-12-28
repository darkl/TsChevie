import { expect, it } from 'vitest';
import { Coxeter } from '../src/coxeter/Coxeter.js';
import { HeckeAlgebra } from '../src/hecke/HeckeAlgebra.js';
import { MultivariateLaurentPolynomial as P } from '../src/algebra/MultivariateLaurentPolynomial.js';
import {
  KazhdanLusztigBasis,
  AsymptoticHeckeAlgebra,
  heckeCharacterAsymptotics,
} from '../src/hecke/asymptotic/index.js';
import { KazhdanLusztigCells } from '../src/hecke/cells/KazhdanLusztigCells.js';
import { weylCharacterTable } from '../src/hecke/weyl/WeylCharacterTable.js';
import {
  f4GeckRows,
  f4GeckInvariant,
  f4GeckFamilies,
  f4NativeLabel,
} from './fixtures/F4AsymptoticReference.ts';
import { asymptoticReference } from './fixtures/AsymptoticReference.ts';
import { dihedralChamberReference } from './fixtures/DihedralAsymptoticReference.ts';
const v = P.variable('v');
function basis(W: Coxeter, a: number, b: number): KazhdanLusztigBasis {
  const weights = [a, a, b, b];
  return new KazhdanLusztigBasis(
    new HeckeAlgebra(
      W,
      weights.map((d) => [v.pow(2 * d), -1] as const),
    ),
    weights,
  );
}
async function ordinaryAxes() {
  const table = await weylCharacterTable(new Coxeter('F', 4)),
    columns = [...table.columns()];
  const reversed = columns.map((c) => table.classOf(c.word.map((s) => 3 - s)));
  function locate(value: (j: number) => bigint): number {
    const matches = f4GeckRows.flatMap((_, i) =>
      columns.every((c, j) => table.value(i, c.index) === value(j)) ? [i] : [],
    );
    expect(matches.length).toBe(1);
    return matches[0];
  }
  const sign = f4GeckRows.map((_, i) =>
    locate((j) => table.value(i, columns[j].index) * (columns[j].word.length % 2 === 0 ? 1n : -1n)),
  );
  const reverse = f4GeckRows.map((_, i) => locate((j) => table.value(i, reversed[j])));
  for (let i = 0; i < 25; i++) {
    expect(reverse[reverse[i]]).toBe(i);
    expect(sign[sign[i]]).toBe(i);
    expect(sign[reverse[i]]).toBe(reverse[sign[i]]);
  }
  return { table, sign, reverse };
}
const axes = ordinaryAxes();
it.each([
  [1, 1],
  [1, 2],
  [2, 3],
  [1, 3],
  [2, 1],
  [3, 2],
  [3, 1],
] as const)(
  'matches Geck Tables 1-2 in native order at F4 weights (%i,%i)',
  async (a, b) => {
    const { table, sign, reverse } = await axes,
      B = basis(table.group, a, b);
    const X = await heckeCharacterAsymptotics(B),
      small = Math.min(a, b),
      big = Math.max(a, b);
    const expected = f4GeckRows.map((_, i) => f4GeckInvariant(a <= b ? i : reverse[i], small, big));
    for (let i = 0; i < 25; i++) {
      expect(X.row(i).label).toBe(f4NativeLabel(i));
      expect(X.row(i).a).toBe(expected[i].a);
      expect(X.row(i).leadingSchurCoefficient.equals(expected[i].f)).toBe(true);
      expect(X.row(i).A).toBe(12 * (a + b) - expected[sign[i]].a);
    }
    // Published character-family partition only: no claim of a full word-cell run.
    const families = f4GeckFamilies(small, big).map((g) => g.map((i) => (a <= b ? i : reverse[i])));
    expect(families.length).toBe(small === big ? 11 : big === 2 * small ? 15 : 21);
    expect([...new Set(families.flat())].sort((a, b) => a - b)).toEqual(
      Array.from({ length: 25 }, (_, i) => i),
    );
    for (const family of families) {
      expect(new Set(family.map((i) => X.row(i).a)).size).toBe(1);
    }
    expect(
      families.reduce((n, g) => n + g.reduce((s, i) => s + f4GeckRows[i].native[0] ** 2, 0), 0),
    ).toBe(1152);
    for (const s of [0, 2]) {
      const ca = await X.lusztigaw([s]),
        A = await X.lusztigAw([s]),
        d = B.weights[s];
      const column = table.classOf([s]);
      for (let i = 0; i < 25; i++) {
        const dimension = X.row(i).degree,
          t = table.value(i, column);
        expect(ca.coefficient(i)).toBe(expected[i].a === d ? (dimension - t) / 2n : 0n);
        expect(A.coefficient(i)).toBe(expected[sign[i]].a === d ? (dimension + t) / 2n : 0n);
      }
    }
  },
  15000,
);
it.each([
  [1, 1],
  [1, 2],
  [2, 3],
  [1, 3],
  [2, 1],
  [3, 2],
  [3, 1],
] as const)(
  'checks selected actual F4 leading products at (%i,%i) without global cell construction',
  (a, b) => {
    const J = new AsymptoticHeckeAlgebra(
      new KazhdanLusztigCells(basis(new Coxeter('F', 4), a, b)),
      { maximumProducts: 10 },
    );
    const ref = a === b ? asymptoticReference('B2') : dihedralChamberReference('B', a > b ? 0 : 1);
    const pairs = [
      [1, 1],
      [2, 2],
      [1, 2],
      [3, 4],
      [5, 5],
      [6, 6],
    ] as const;
    for (const [x, y] of pairs) {
      const move = (w: readonly number[]) => w.map((s) => s + 1);
      const expected = ref
        .leading(x, y)
        .map(([z, coefficient]) => ({ word: move(ref.words[z]), coefficient }));
      expect(J.structureConstants(move(ref.words[x]), move(ref.words[y]))).toEqual(expected);
      const degree = ref.a[x];
      expect(J.a(move(ref.words[x]))).toBe(
        typeof degree === 'number'
          ? degree
          : degree[0] * Math.min(a, b) + degree[1] * Math.abs(a - b),
      );
    }
  },
  10000,
);
it('transports the F4 parabolic values and invariant rows through a reversed Cartan frame', async () => {
  const W = new Coxeter('F', 4),
    R = new Coxeter([...W.cartan].reverse().map((r) => [...r].reverse()));
  const J = new AsymptoticHeckeAlgebra(new KazhdanLusztigCells(basis(R, 2, 1)), {
    maximumProducts: 1,
  });
  expect(J.a([1, 2, 1])).toBe(3);
  expect(J.structureConstants([1, 2, 1], [1, 2, 1])).toEqual([
    { word: [1, 2, 1], coefficient: -1n },
  ]);
  const X = await heckeCharacterAsymptotics(basis(W, 1, 2)),
    Y = await heckeCharacterAsymptotics(basis(R, 2, 1));
  for (let i = 0; i < 25; i++) {
    expect([Y.row(i).a, Y.row(i).A]).toEqual([X.row(i).a, X.row(i).A]);
  }
});
