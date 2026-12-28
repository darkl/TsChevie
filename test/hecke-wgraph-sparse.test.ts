import { expect, it } from 'vitest';
import {
  Coxeter,
  HeckeAlgebra,
  type HeckeElement,
  MultivariateLaurentPolynomial as P,
  Rational,
  wGraph,
  wGraphFromChevie,
  dualWGraph,
  wGraphRepresentation,
  type Word,
} from '../src/index.js';
const v = P.variable('v');
const W = new Coxeter('A', 2);
const graph = wGraph(W, [[0], [1]], [{ x: 0, y: 1, xy: new Rational(1, 3), yx: 3 }]);

it('applies a written word and a linear combination to indexed source columns over exact ordered roots', () => {
  const a = P.variable('a');
  const b = P.variable('b');
  const H = new HeckeAlgebra(
    W,
    W.rank.map(() => [a.pow(2), b.pow(2).neg()] as const),
  );
  const R = wGraphRepresentation(H, graph, { rootParameter: a.mul(b).neg() });
  expect(R.column([0], 1)).toEqual([
    { row: 0, coefficient: a.mul(b).mul(new Rational(-1, 3)) },
    { row: 1, coefficient: a.pow(2) },
  ]);
  const inputs: readonly (Word | HeckeElement)[] = [
    [],
    [1],
    [0, 0],
    [0, 1, 0, 1],
    H.T([1, 1, 0]),
    H.zero,
    H.T([0, 1]).scale(v).sub(H.one),
  ];
  for (const input of inputs) {
    const matrix = R.matrix(input);
    expect(R.trace(input)).toEqual(matrix[0][0].add(matrix[1][1]));
    for (const j of [0, 1]) {
      const column = R.column(input, j);
      expect(Object.isFrozen(column)).toBe(true);
      expect(column.every(Object.isFrozen)).toBe(true);
      expect(column).toEqual(
        matrix.flatMap((row, i) => (row[j].isZero ? [] : [{ row: i, coefficient: row[j] }])),
      );
    }
  }
  const other = new HeckeAlgebra(W, 1);
  expect(() => R.column(other.zero, 1)).toThrow(/parent/);
  for (const i of [NaN, -1, 2, 1.5]) {
    expect(() => R.column(H.zero, i)).toThrow(RangeError);
    expect(() => R.column([i], 0)).toThrow(RangeError);
    expect(() => R.trace([i])).toThrow(RangeError);
  }
});

it('omits zero entries at singular roots and retains rank-zero identity columns', () => {
  const R = wGraphRepresentation(new HeckeAlgebra(W, 0), graph);
  expect(R.column([0], 1)).toEqual([]);
  expect(R.trace([0])).toEqual(P.of(-1));
  const unit = new Coxeter([]);
  const U = wGraphRepresentation(new HeckeAlgebra(unit, 1), wGraph(unit, [[]], []));
  expect(U.column([], 0)).toEqual([{ row: 0, coefficient: P.of(1) }]);
  expect(U.column(U.algebra.one.sub(U.algebra.one), 0)).toEqual([]);
});

it('streams braids, traces and character decomposition for 4096 two-dimensional summands', () => {
  const blocks = 4096;
  const sets = Array.from({ length: 2 * blocks }, (_, i) => [i % 2]);
  const edges = Array.from({ length: blocks }, (_, i) => ({ x: 2 * i, y: 2 * i + 1, xy: 1 }));
  const H = new HeckeAlgebra(W, v.pow(2));
  const R = wGraphRepresentation(H, wGraph(W, sets, edges));
  const last = 2 * blocks - 1;
  expect(R.column([0], last)).toEqual([
    { row: last - 1, coefficient: v },
    { row: last, coefficient: v.pow(2) },
  ]);
  expect(R.trace([0, 1])).toEqual(v.pow(2).mul(-blocks));
  expect(R.character().multiplicities).toEqual([0, blocks, 0]);
}, 15000);

it('shares frozen graph data across conversions and checks structural inputs independently', () => {
  const H = new HeckeAlgebra(W, v.pow(2));
  const compact = wGraphFromChevie(W, [
    [[1], [2], [1], [2]],
    [
      [
        1,
        [
          [1, 2],
          [3, 4],
        ],
      ],
    ],
  ]);
  const R = wGraphRepresentation(H, compact);
  const cell = wGraphRepresentation(H, compact, { convention: 'cell' });
  for (const model of [R, cell]) {
    expect(model.graph.descents).toBe(compact.descents);
    expect(model.graph.edges).toBe(compact.edges);
  }
  expect(R.graph.convention).toBe('table');
  expect(cell.graph.convention).toBe('cell');
  expect(cell.column([0], 1)[0].coefficient).toEqual(v.neg());
  expect(R.column([0], 1)[0].coefficient).toEqual(v);
  for (const { edges } of [compact, dualWGraph(compact)]) {
    expect(edges[0].xy).toBe(edges[1].xy);
    expect(edges[0].xy).toBe(edges[0].yx);
  }

  const edited = { ...compact, descents: [[0], [1], [0], [1]] };
  const copy = wGraphRepresentation(H, edited);
  edited.descents[2].push(0);
  expect(copy.graph.descents).toEqual(compact.descents);
  expect(() => wGraphRepresentation(H, edited)).toThrow(/Repeated generator/);
  expect(() => wGraphRepresentation(H, { ...compact, edges: [] })).toThrow(/braid/);
  const U = new Coxeter('A', 1);
  expect(() => wGraphRepresentation(new HeckeAlgebra(U, 1), { ...compact, group: U })).toThrow(
    /index/,
  );
});
