import { expect, it } from 'vitest';
import * as api from '../src/index.js';
import {
  heckeRepresentation,
  bipartitionRepresentation,
} from '../src/hecke/representation/index.js';
import { readFixture } from './fixtures/FixtureIO.ts';
import { signedHeckeParent } from './fixtures/HeckeSourceReference.ts';
import { checkGraphRelations } from './fixtures/HeckeGraphRelations.ts';
import { blockDiagonal } from '../src/algebra/Matrix.js';

const { Coxeter, HeckeAlgebra, heckeCharacterTable, MultivariateLaurentPolynomial: P } = api;
const A = P.variable('A'),
  B = P.variable('B'),
  a = P.variable('a'),
  b = P.variable('b');
const zero = P.of(0),
  one = P.of(1);
const fixture = readFixture(
  'hecke-type-b-characters.json',
  new URL('./fixtures/oracles/hecke-type-b-characters.json', import.meta.url),
);

function parent(W: api.Coxeter): api.HeckeAlgebra {
  const special = W.cartantype[0][1][0];
  return new HeckeAlgebra(
    W,
    W.rank.map((s) => (s === special ? ([A, B] as const) : ([a, b] as const))),
  );
}

it('fixes the oriented B2 action and its reversed C2 frame, with four independent roots', async () => {
  for (const type of ['B', 'C'] as const) {
    const H = parent(new Coxeter(type, 2));
    const [s, t] = H.group.cartantype[0][1];
    expect(s).toBe(type === 'B' ? 0 : 1);
    const R = await heckeRepresentation(H, 1);
    if (R.kind !== 'bipartition') {
      throw new Error('Expected a bipartition');
    }
    expect(R.label).toBe('1.1');
    expect(R.bitableau(0)).toEqual([[[1]], [[2]]]);
    expect(R.bitableau(1)).toEqual([[[2]], [[1]]]);
    expect(R.generator(s)).toEqual([
      [A, B.mul(a.add(b)).neg()],
      [zero, B],
    ]);
    expect(R.generator(t)).toEqual([
      [zero, a.mul(b).neg()],
      [one, a.add(b)],
    ]);
    expect(R.trace([s, t])).toEqual(zero);
    expect(R.trace([s, t, s, t])).toEqual(A.mul(B).mul(a).mul(b).mul(-2));
    const element = H.T([s, s, t]).scale(a).add(H.one);
    expect(R.trace(element)).toEqual(R.trace([s, s, t]).mul(a).add(2));
    expect(R.column(element, 0)).toEqual(
      R.matrix(element).flatMap((row, i) =>
        row[0].isZero ? [] : [{ row: i, coefficient: row[0] }],
      ),
    );
    checkGraphRelations(R, [], undefined, ['0,1']);
  }
});

it('intertwines both pinned cmplximp.jl rank-two matrices without dividing by a parameter', async () => {
  const H = parent(new Coxeter('B', 2));
  const R = await heckeRepresentation(H, 1);
  // cmplximp.jl:1426–1435. The columns are an A eigenvector and its chain translate.
  const source = [
    [
      [A, zero],
      [one.neg(), B],
    ],
    [
      [a, a.mul(A).add(b.mul(B))],
      [zero, b],
    ],
  ];
  const change = [
    [B.sub(A), B.mul(a.add(b))],
    [one, b],
  ];
  function multiply(
    X: api.HeckeRepresentationMatrix,
    Y: api.HeckeRepresentationMatrix,
  ): api.HeckeRepresentationMatrix {
    return X.map((row) => [0, 1].map((j) => row[0].mul(Y[0][j]).add(row[1].mul(Y[1][j]))));
  }
  for (const [s, M] of source.entries()) {
    expect(multiply(M, change)).toEqual(multiply(change, R.generator(s)));
  }
});

it('selects all higher-rank native labels without computing their characters', async () => {
  for (const c of fixture.cases.filter((x) => x.rank >= 5)) {
    const H = signedHeckeParent(api, c);
    for (const [i, pair] of c.rowBipartitions.entries()) {
      const R = await heckeRepresentation(H, BigInt(i));
      expect(R.parameter).toEqual({ family: 'B', bipartition: pair });
      expect(R.dimension).toBe(Number(c.groupValues[i][0]));
    }
  }
});

it('matches native independent class traces coefficient by coefficient, including singular cases', async () => {
  let count = 0;
  for (const c of fixture.cases) {
    if (c.rank > 4) {
      continue;
    }
    const H = signedHeckeParent(api, c);
    let degrees = 0n;
    for (const [i, label] of c.rowLabels.entries()) {
      const R = await api.heckeRepresentation(H, [i]);
      expect(R.kind).toBe('bipartition');
      expect(R.label).toBe(label);
      expect(R.index).toBe(BigInt(i));
      expect(R.parameter).toEqual({ family: 'B', bipartition: c.rowBipartitions[i] });
      degrees += BigInt(R.dimension) ** 2n;
      expect(R.dimension).toBe(Number(c.groupValues[i][0]));
      const ch = R.character();
      expect(ch.matrixColumns).toBeUndefined();
      expect(ch.constituents).toEqual([i]);
      expect(ch.values.map((x) => x.toCanonical(c.variables))).toEqual(c.values[i]);
      count += ch.values.length;
    }
    expect(degrees).toBe(BigInt(c.order));
  }
  expect(count).toBe(1600);
}, 30000);

it('checks both internal Specht actions and the four-braid on all 80 columns of B6', async () => {
  const c = fixture.cases.find((x) => x.name === 'B6-unequal');
  if (c === undefined) {
    throw new Error('Missing B6 fixture');
  }
  const H = signedHeckeParent(api, c);
  const index = c.rowLabels.indexOf('21.21');
  const R = await heckeRepresentation(H, BigInt(index));
  expect(R.dimension).toBe(80);
  checkGraphRelations(R, ['1,2', '2,3', '3,4', '4,5'], undefined, ['0,1']);
  for (const j of [0, 1, 2, 7, 12, 17, 23, 42, 63, 64]) {
    expect(R.trace(c.classWords[j]).toCanonical(c.variables)).toEqual(c.values[index][j]);
  }
}, 20000);

it('retains every braid under permutation, nonunit parameters and coincident or zero roots', () => {
  const W = new Coxeter('C', 4);
  const order = [3, 1, 0, 2];
  const moved = new Coxeter(order.map((i) => order.map((j) => W.cartan[i][j])));
  const frame = moved.cartantype[0][1];
  const shape = [[2], [1, 1]] as const;
  const native = bipartitionRepresentation(parent(W), shape);
  const R = bipartitionRepresentation(parent(moved), shape);
  expect(frame.map((s) => R.generator(s))).toEqual(native.generators);
  expect(R.trace([2, 1, 3, 0, 3, 1, 2])).toEqual(native.trace([0, 1, 2, 3, 2, 1, 0]));
  checkGraphRelations(R, ['1,3', '0,3'], undefined, ['1,2']);
  for (const [U, V, x, y] of [
    [A, A, a, b],
    [A, B, a, a],
    [A, B, a, 0],
    [A, 0, 0, b],
    [0, B, 0, 0],
    [A.add(1), B.sub(1), a.add(1), b.sub(1)],
  ] as const) {
    const H = new HeckeAlgebra(W, [
      [U, V],
      [x, y],
      [x, y],
      [x, y],
    ]);
    const M = bipartitionRepresentation(H, shape);
    checkGraphRelations(M, ['1,2', '2,3'], undefined, ['0,1']);
    const T = heckeCharacterTable(H);
    expect(M.character(T).constituents).toEqual([T.rowLabels.indexOf('2.11')]);
  }
}, 20000);

it('selects sparse shuffles above the array limit, without enumerating bipartitions or tableaux', async () => {
  const H = parent(new Coxeter('B', 36));
  const R = bipartitionRepresentation(H, [[18], [18]]);
  expect(R.dimension).toBe(9075135300);
  expect(R.column([18], 0)).toEqual([{ row: 1, coefficient: one }]);
  const last = R.dimension - 1;
  expect(R.bitableau(last)[0][0][0]).toBe(19);
  expect(R.column([0], last)).toHaveLength(19);
  expect(() => R.generator(0)).toThrow(/array length/);
  const M = await heckeRepresentation(H, 18n);
  expect(M.parameter).toEqual({
    family: 'B',
    bipartition: [Array<number>(18).fill(1), Array<number>(18).fill(1)],
  });
  expect(M.dimension).toBe(R.dimension);
}, 20000);

it('keeps rank one in the A1 ordering and tensors a transported B factor with A1', async () => {
  for (const type of ['B', 'C'] as const) {
    const K = new HeckeAlgebra(new Coxeter(type, 1), [[A, B]]);
    for (const [i, root] of [B, A].entries()) {
      const R = await heckeRepresentation(K, i);
      expect(R.kind).toBe('specht');
      expect(R.trace([0])).toEqual(root);
    }
  }
  const cartan = blockDiagonal(new Coxeter('B', 2).cartan, new Coxeter('A', 1).cartan);
  const order = [0, 2, 1];
  const H = new HeckeAlgebra(new Coxeter(order.map((i) => order.map((j) => cartan[i][j]))), [
    [A, B],
    [b, a],
    [a, b],
  ]);
  const R = await heckeRepresentation(H, [1, 0]);
  expect(R.label).toBe('1.1,11');
  expect(R.character().constituents).toEqual([2]);
  expect(R.trace([1, 0, 2, 0, 2])).toEqual(A.mul(B).mul(a.pow(2)).mul(b).mul(-2));
});

it('validates shapes, native positions and immutable sparse basis records', async () => {
  const H = parent(new Coxeter('B', 3));
  const shape: [number[], number[]] = [[1], [2]];
  const M = bipartitionRepresentation(H, shape);
  shape[0][0] = 3;
  expect(M.parameter.bipartition).toEqual([[1], [2]]);
  expect(Object.isFrozen(M.bitableau(0)[1][0])).toBe(true);
  expect(() => M.bitableau(M.dimension)).toThrow(RangeError);
  expect(() => M.column([-1], 0)).toThrow(RangeError);
  for (const parts of [
    [[1], [1]],
    [[2, 0], [1]],
    [[1, 2], []],
  ] as const) {
    expect(() => bipartitionRepresentation(H, parts)).toThrow(RangeError);
  }
  expect(() =>
    bipartitionRepresentation(new HeckeAlgebra(new Coxeter('A', 3)), [[1], [2]]),
  ).toThrow(RangeError);
  await expect(heckeRepresentation(H, 10n)).rejects.toThrow(RangeError);
  await expect(heckeRepresentation(H, [1, 0])).rejects.toThrow(RangeError);
});
