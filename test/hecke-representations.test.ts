import { expect, it } from 'vitest';
import * as api from '../src/index.js';
import { heckeRepresentation } from '../src/hecke/index.js';
import { blockDiagonal } from '../src/algebra/Matrix.js';
import { checkGraphRelations } from './fixtures/HeckeGraphRelations.ts';

const { Coxeter, HeckeAlgebra, heckeCharacterTable, MultivariateLaurentPolynomial: P } = api;
const v = P.variable('v'),
  q = v.pow(2);
function moved(cartan: readonly (readonly number[])[], order: readonly number[]): api.Coxeter {
  return new Coxeter(order.map((i) => order.map((j) => cartan[i][j])));
}

it('dispatches every native A4 row in its transported frame and checks the ordered degrees', async () => {
  expect(heckeRepresentation).toBe(api.heckeRepresentation);
  const W = new Coxeter('A', 4);
  const H = new HeckeAlgebra(W, q);
  const K = new HeckeAlgebra(moved(W.cartan, [2, 0, 3, 1]), q);
  const frame = K.group.cartantype[0][1];
  const table = heckeCharacterTable(K);
  const degrees = [1, 4, 5, 6, 5, 4, 1];
  for (const [i, d] of degrees.entries()) {
    const R = await heckeRepresentation(K, [i]);
    if (R.kind !== 'specht') {
      throw new Error('Expected a Specht module');
    }
    expect(R.index).toBe(BigInt(i));
    expect(R.label).toBe(table.rowLabels[i]);
    expect(R.parameter).toEqual(table.rowParameters[i]);
    expect(R.dimension).toBe(d);
    const native = api.spechtRepresentation(H, R.parameter.partition);
    expect(frame.map((s) => R.generator(s))).toEqual(native.generators);
    expect(R.character(table).constituents).toEqual([i]);
    expect(R.character(table).values).toEqual(table.values[i]);
    checkGraphRelations(R, ['0,2', '0,3', '1,3']);
  }
});

it('handles the empty tuple, exact indices larger than Number and invalid inputs', async () => {
  const unit = new HeckeAlgebra(new Coxeter([]));
  const R = await heckeRepresentation(unit, [], { factors: [] });
  expect(R.kind).toBe('specht');
  expect(R.parameter).toEqual({ family: 'A', partition: [1] });
  expect(R.generators).toEqual([]);
  expect(R.character().values).toEqual([P.of(1)]);
  expect(R.column(unit.one, 0)).toEqual([{ row: 0, coefficient: P.of(1) }]);
  for (const i of [-1, 1n, 0.25, NaN, [0]]) {
    await expect(heckeRepresentation(unit, i)).rejects.toThrow(RangeError);
  }
  const n = 54;
  const W = new Coxeter(
    Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 2 : 0))),
  );
  const H = new HeckeAlgebra(W, q);
  const index = (1n << 54n) - 2n;
  const M = await heckeRepresentation(H, index);
  expect(M.index).toBe(index);
  expect(M.dimension).toBe(1);
  expect(M.trace([0, 53, 0])).toEqual(q.pow(2).neg());
  expect(() => M.character()).toThrow(/array length/);
  await expect(heckeRepresentation(H, Number(index))).rejects.toThrow(RangeError);
  await expect(heckeRepresentation(H, index, { factors: [] })).rejects.toThrow(/factor option/);
});

it('keeps independent ordered pairs and tensor columns on interleaved components', async () => {
  const A = new Coxeter('A', 2);
  const W = moved(blockDiagonal(A.cartan, A.cartan), [0, 3, 1, 2]);
  const x = [P.variable('a'), P.variable('b')] as const;
  const y = [P.variable('c'), P.variable('d')] as const;
  const H = new HeckeAlgebra(W, [x, y, x, y]);
  const R = await heckeRepresentation(H, [1, 1]);
  if (R.kind !== 'product') {
    throw new Error('Expected a product');
  }
  expect(R.index).toBe(4n);
  checkGraphRelations(R, ['0,2', '1,3']);
  expect(R.label).toBe('21,21');
  expect(R.factors.map((f) => f.generators)).toEqual([
    [0, 2],
    [1, 3],
  ]);
  const T = heckeCharacterTable(H);
  expect(R.parameter).toEqual(T.row(4n).parameter);
  expect(R.dimension).toBe(4);
  const X = api.spechtRepresentation(new HeckeAlgebra(A, [x, x]), [2, 1]);
  const Y = api.spechtRepresentation(new HeckeAlgebra(A, [y, y]), [2, 1]);
  const w = [1, 2, 0, 3, 2, 3, 1];
  const L = X.matrix([1, 0, 1]),
    N = Y.matrix([0, 1, 1, 0]);
  const dense = L.flatMap((row) =>
    N.map((other) => row.flatMap((c) => other.map((d) => c.mul(d)))),
  );
  expect(R.matrix(w)).toEqual(dense);
  const element = H.T(w).add(H.one);
  for (let j = 0; j < 4; j++) {
    expect(R.column(element, j)).toEqual(
      dense.flatMap((row, i) => {
        const coefficient = row[j].add(Number(i === j));
        return coefficient.isZero ? [] : [{ row: i, coefficient }];
      }),
    );
  }
  expect(R.trace(element)).toEqual(dense.reduce((sum, row, i) => sum.add(row[i]), P.of(4)));
  expect(R.character(T).values).toEqual(T.values[4]);
  expect(R.character().matrixColumns).toBeUndefined();
  expect(() => R.column([4], 0)).toThrow(RangeError);
  expect(() => R.trace(X.algebra.one)).toThrow(/same parent/);
  expect(() => R.character(heckeCharacterTable(X.algebra))).toThrow(/same parent/);
});

it('reuses the stored F4 and E6 graphs with their native labels and ambient columns', async () => {
  for (const [W, i] of [
    [new Coxeter('F', 4), 16],
    [new Coxeter('E', 6), 23],
  ] as const) {
    const H = new HeckeAlgebra(W, q);
    const R = await heckeRepresentation(H, BigInt(i), { rootParameter: v.neg() });
    if (R.kind !== 'wgraph') {
      throw new Error('Expected a stored graph');
    }
    expect(R.graph.index).toBe(i);
    expect(R.parameter).toEqual(heckeCharacterTable(H).row(i).parameter);
    expect(R.rootParameter).toEqual(v.neg());
    expect(R.label).toBe(R.graph.label);
    expect(R.character().constituents).toEqual([i]);
  }
}, 20000);

it('uses independent signs on the two exceptional factors without constructing dense matrices', async () => {
  const E7 = new Coxeter('E', 7),
    E8 = new Coxeter('E', 8);
  const H = new HeckeAlgebra(new Coxeter(blockDiagonal(E7.cartan, E8.cartan)), q);
  const options = { rootParameter: v.neg(), factors: [{}, { rootParameter: v }] };
  const T = heckeCharacterTable(H, options);
  const pending = heckeRepresentation(H, [58, 61], options);
  options.factors[1].rootParameter = v.neg();
  const R = await pending;
  expect(R.dimension).toBe(512 * 4096);
  const j = [54, 105];
  const value = R.trace(T.column(j).word);
  expect(value).toEqual(T.value(R.index, j));
  expect(value.isZero).toBe(false);
  expect(value).toEqual(heckeCharacterTable(H).value(R.index, j).neg());
  expect(R.column([9], 365)).toContainEqual({ row: 3433, coefficient: v.mul(-4) });
}, 20000);

it('identifies exactly the action-derived product columns in an E8 character', async () => {
  const W = new Coxeter(blockDiagonal(new Coxeter('A', 1).cartan, new Coxeter('E', 8).cartan));
  const H = new HeckeAlgebra(W, q);
  const R = await heckeRepresentation(H, [0, 61], { factors: [{}, { rootParameter: v.neg() }] });
  const ch = R.character();
  expect(ch.constituents).toEqual([61]);
  expect(ch.values).toHaveLength(224);
  expect(ch.matrixColumns).toHaveLength(16);
  expect(ch.matrixColumns).toContain(112 + 65);
  expect(ch.matrixColumns).not.toContain(112 + 105);
  expect(ch.values[112 + 105]).toEqual(v.pow(7).neg());
  expect(R.trace(ch.table.column([1, 105]).word)).toEqual(ch.values[112 + 105]);
  expect(() => R.character(heckeCharacterTable(H))).toThrow(/expansion|splitting/);
}, 20000);

it('rejects missing models and unsupported graph parameters before returning a module', async () => {
  for (const W of [new Coxeter('D', 4), new Coxeter('G', 2)]) {
    await expect(heckeRepresentation(new HeckeAlgebra(W, q), 0)).rejects.toThrow(
      /representation provider/,
    );
  }
  const W = new Coxeter('F', 4);
  await expect(
    heckeRepresentation(
      new HeckeAlgebra(W, [
        [1, -1],
        [1, -1],
        [q, -1],
        [q, -1],
      ]),
      0,
    ),
  ).rejects.toThrow(/equal ordered/);
  await expect(heckeRepresentation(new HeckeAlgebra(W), 0)).rejects.toThrow(/rootParameter/);
  await expect(
    heckeRepresentation(new HeckeAlgebra(W, q), 0, { rootParameter: 1 }),
  ).rejects.toThrow(/square/);
});

it('rejects holes in written words before sparse actions in every generator frame', async () => {
  const missing = new Array<number>(1);
  const A = new Coxeter('A', 2);
  for (const W of [
    A,
    new Coxeter('C', 2),
    new Coxeter('F', 4),
    new Coxeter(blockDiagonal(A.cartan, A.cartan)),
  ]) {
    const R = await heckeRepresentation(new HeckeAlgebra(W, q), 1);
    expect(() => R.column(missing, 0)).toThrow(RangeError);
    expect(() => R.trace(missing)).toThrow(RangeError);
    expect(() => R.matrix(missing)).toThrow(RangeError);
  }
});
