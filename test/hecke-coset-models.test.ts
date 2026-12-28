import { expect, it } from 'vitest';
import { Coxeter } from '../src/coxeter/Coxeter.js';
import { spets } from '../src/rootdata/RootDatumCoset.js';
import { HeckeAlgebra } from '../src/hecke/HeckeAlgebra.js';
import { MultivariateLaurentPolynomial as P } from '../src/algebra/MultivariateLaurentPolynomial.js';
import { blockDiagonal } from '../src/algebra/Matrix.js';
import { heckeCosetTable } from '../src/hecke/index.js';
import { checkHeckeCosetRelations } from './fixtures/HeckeCosetRelations.js';
const v = P.variable('v'),
  q = v.pow(2);

it.each([
  ['A', 3, [2, 1, 0]],
  ['D', 4, [1, 0, 2, 3]],
  ['D', 4, [3, 1, 2, 0]],
] as const)(
  'checks every %s%i row with exact quadratic, braid and Phi relations',
  async (type, n, diagram) => {
    const W = new Coxeter(type, n),
      T = await heckeCosetTable(new HeckeAlgebra(W, q), spets(W.datum, diagram), {
        rootParameter: v,
      });
    const ordinary = await heckeCosetTable(new HeckeAlgebra(W, 1), T.coset);
    for (const row of T.rows()) {
      const E = T.extension(row.index),
        M = await E.model();
      checkHeckeCosetRelations(M, diagram, T.ordinary.characters.diagramOrder);
      expect(M.character().constituents).toEqual([Number(row.ordinaryIndex)]);
      for (const c of T.columns()) {
        expect(M.traceCoset(c.word).equals(T.value(row.index, c.index))).toBe(true);
        expect(
          T.value(row.index, c.index)
            .evaluate({ v: 1 })
            .equals(ordinary.ordinary.value(row.index, c.index)),
        ).toBe(true);
      }
      const H2 = new HeckeAlgebra(W, q);
      expect(() => E.trace(H2.one)).toThrow(/same parent/);
      expect(() => M.traceCoset(H2.one)).toThrow(/same parent/);
      expect(() => E.trace(Array<number>(1))).toThrow(/generator/);
    }
  },
);

it('contracts a parameter-invariant component cycle with nontrivial opposition return', async () => {
  const A = new Coxeter('A', 2),
    W = new Coxeter(blockDiagonal(A.cartan, A.cartan));
  const H = new HeckeAlgebra(W, q),
    F = spets(W.datum, [2, 3, 1, 0]);
  const options = { factors: [{ rootParameter: v }] },
    pending = heckeCosetTable(H, F, options);
  options.factors[0].rootParameter = v.add(1);
  const T = await pending,
    base = await heckeCosetTable(new HeckeAlgebra(A, q), spets(A.datum, [1, 0]), {
      rootParameter: v,
    });
  expect(T.ordinary.factorSizes).toEqual([3n]);
  for (const row of T.rows()) {
    const E = T.extension(row.index),
      M = await E.model();
    checkHeckeCosetRelations(M, T.ordinary.characters.diagram, 4);
    expect(E.trace([0, 2, 1, 3]).equals(base.trace(row.index, [0, 1, 0, 1]))).toBe(true);
    expect(M.traceCoset([0, 2, 1, 3]).equals(E.trace([0, 2, 1, 3]))).toBe(true);
  }
});

it('keeps independent unequal B parameters in a swapped component cycle', async () => {
  const B = new Coxeter('B', 2),
    W = new Coxeter(blockDiagonal(B.cartan, B.cartan));
  const x = P.variable('x'),
    y = P.variable('y'),
    z = P.variable('z'),
    t = P.variable('t');
  const H = new HeckeAlgebra(W, [
    [x, y],
    [z, t],
    [x, y],
    [z, t],
  ]);
  const T = await heckeCosetTable(H, spets(W.datum, [2, 3, 0, 1]));
  for (const row of T.rows()) {
    const E = T.extension(row.index),
      M = await E.model();
    checkHeckeCosetRelations(M, T.ordinary.characters.diagram, 2);
    for (const word of [[], [0], [1], [0, 1, 2, 3, 0]]) {
      expect(M.traceCoset(word).equals(E.trace(word))).toBe(true);
    }
  }
});

it('keeps rank zero and indexed traces outside matrix dimension limits', async () => {
  const unitH = new HeckeAlgebra(new Coxeter('A', 0)),
    unit = await heckeCosetTable(unitH, spets(unitH.group.datum));
  expect(unit.value([], []).toString()).toBe('1');
  expect(unit.trace([], unitH.scalar(3)).toString()).toBe('3');
  expect((await unit.extension([]).model()).traceCoset([]).toString()).toBe('1');
  const W = new Coxeter(
    Array.from({ length: 60 }, (_, i) => Array.from({ length: 60 }, (_, j) => (i === j ? 2 : 0))),
  );
  const T = await heckeCosetTable(new HeckeAlgebra(W, q), spets(W.datum));
  expect(T.size).toBe(2n ** 60n);
  expect(T.trace(2n ** 59n + 1n, [0, 59]).variables).toEqual(['v']);
  const A = new Coxeter('A', 39),
    C = await heckeCosetTable(
      new HeckeAlgebra(A, q),
      spets(
        A.datum,
        A.rank.map((s) => 38 - s),
      ),
      { rootParameter: v },
    );
  const row = C.rowIndex({ family: '2A', parameter: { family: 'A', partition: [10, 10, 10, 10] } });
  const d = C.row(row).degree;
  expect(d > BigInt(Number.MAX_SAFE_INTEGER)).toBe(true);
  const E = C.extension(row),
    N = E.normalizations[0];
  expect(C.value(row, 0).equals(N.normalizingScalar.mul(N.preferredSign).mul(d))).toBe(true);
  await expect(E.model()).rejects.toThrow(/safe precision/);
});

it('transports a nonstandard D fork and its matrices simultaneously', async () => {
  const D = new Coxeter('D', 4),
    order = [2, 0, 3, 1],
    diagram = [3, 1, 2, 0];
  const W = new Coxeter(order.map((i) => order.map((j) => D.cartan[i][j])));
  const theta = order.map((i) => order.indexOf(diagram[i]));
  const T = await heckeCosetTable(new HeckeAlgebra(W, q), spets(W.datum, theta));
  const reference = await heckeCosetTable(new HeckeAlgebra(D, q), spets(D.datum, diagram));
  expect([...T.rows()].map((r) => r.label)).toEqual([...reference.rows()].map((r) => r.label));
  const row = [...T.rows()].find((r) => r.degree === 4n)!;
  const M = await T.extension(row.index).model();
  checkHeckeCosetRelations(M, theta, 2);
  for (const c of T.columns()) {
    expect(M.traceCoset(c.word).equals(T.value(row.index, c.index))).toBe(true);
    expect(
      T.trace(row.index, c.word).equals(
        reference.trace(
          row.index,
          c.word.map((s) => order[s]),
        ),
      ),
    ).toBe(true);
  }
});

it('keeps exact linear-sum coset traces and column diagonals on the public action', async () => {
  const W = new Coxeter('A', 2),
    H = new HeckeAlgebra(W, q);
  const T = await heckeCosetTable(H, spets(W.datum, [1, 0]), { rootParameter: v });
  const E = T.extension(1),
    M = await E.model();
  const input = H.T([0, 1, 0])
    .scale(2)
    .add(H.T([1, 1]))
    .sub(H.one.scale(3));
  // The ordered 2A2 literals give tr(T_w0 Phi)=-2v^3, tr(T_s Phi)=v, tr(Phi)=0.
  const expected = v.pow(3).mul(-3).sub(v);
  expect(M.traceCoset(input).equals(expected)).toBe(true);
  expect(E.trace(input).equals(expected)).toBe(true);
  let diagonal = P.of(0);
  for (let j = 0; j < M.dimension; j++) {
    for (const { row, coefficient } of M.cosetColumn(input, j)) {
      if (row === j) {
        diagonal = diagonal.add(coefficient);
      }
    }
  }
  expect(diagonal.equals(expected)).toBe(true);
  const other = new HeckeAlgebra(W, q).one;
  expect(() => M.cosetColumn(other, 0)).toThrow(/same parent/);
  expect(() => M.traceCoset(other)).toThrow(/same parent/);
  expect(() => M.traceCoset(Array<number>(1))).toThrow(/generator/);
  expect(() => M.cosetColumn(input, M.dimension)).toThrow(/Source/);
});
