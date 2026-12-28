import { expect, it } from 'vitest';
import {
  Coxeter,
  Rational,
  HeckeAlgebra,
  heckeCharacterTable,
  MultivariateLaurentPolynomial as P,
  dualWGraph,
  leftCellWGraph,
  wGraph,
  wGraphFromChevie,
  toChevieWGraph,
  wGraphRepresentation,
  type ChevieWGraph,
} from '../src/index.js';
import * as hecke from '../src/hecke/index.js';
import { cellExample } from './hecke/CellExample.js';

const v = P.variable('v');
const q = v.pow(2);
const zero = P.of(0);
const minus = P.of(-1);

it('distinguishes table conversion, Hecke descent conversion and the C-prime quotient', () => {
  const W = new Coxeter('A', 2);
  const C = cellExample(W, [1, 1]);
  const H = C.basis.algebra;
  const graph = leftCellWGraph(C, [0]);
  expect(graph.cell).toEqual([[0], [1, 0]]);
  expect(graph.descents).toEqual([[0], [1]]);
  expect(graph.edges.map((e) => [e.x, e.y, e.xy.toString(), e.yx.toString()])).toEqual([
    [0, 1, '1', '1'],
  ]);
  const R = wGraphRepresentation(H, graph);
  expect(R.convention).toBe('cell');
  const imported = wGraphFromChevie(W, toChevieWGraph(graph), 'cell');
  expect(wGraphRepresentation(H, imported).generators).toEqual(R.generators);
  expect(R.generator(0)).toEqual([
    [minus, v.neg()],
    [zero, q],
  ]);
  expect(R.generators).toEqual(C.leftCellRepresentation([0], 'sign-dual').generators);
  expect(R.trace([0, 1])).toEqual(q.neg());
  expect(R.character().constituents).toEqual([1]);
  const table = wGraphRepresentation(H, graph, { convention: 'table' });
  expect(table.generator(0)).toEqual([
    [minus, v],
    [zero, q],
  ]);
  expect(table.trace([0, 0])).toEqual(q.pow(2).add(1));
  expect(table.matrix(H.T([0, 0]))).toEqual(table.matrix([0, 0]));
  expect(table.trace(H.basis([0, 0]))).toEqual(P.of(2));
  expect(table.matrix(H.zero)).toEqual([
    [zero, zero],
    [zero, zero],
  ]);
  expect(table.generator(0)).toBe(table.generators[0]);
  expect(hecke.wGraphRepresentation).toBe(wGraphRepresentation);
});

it('recovers the equal-weight leading coefficients and basis order for all cells', () => {
  for (const C of [
    cellExample(new Coxeter([]), []),
    cellExample(new Coxeter('A', 1), [1]),
    cellExample(new Coxeter('A', 3), [2, 2, 2], 'standard', 'z'),
    cellExample(new Coxeter('G', 2), [2, 2], 'normalized', 'z'),
    cellExample(
      new Coxeter([
        [2, 0],
        [0, 2],
      ]),
      [1, 1],
    ),
  ]) {
    for (const cell of C.leftCells) {
      const graph = leftCellWGraph(C, cell[0]);
      const R = wGraphRepresentation(C.basis.algebra, graph);
      const dual = C.leftCellRepresentation(cell[0], 'sign-dual');
      expect(graph.cell).toBe(cell);
      expect(R.generators).toEqual(dual.generators);
      expect(R.character().values).toEqual(dual.character().values);
      expect(R.character().constituents).toEqual(dual.character().constituents);
      expect(R.trace([])).toEqual(P.of(cell.length));
    }
  }
  const unequal = cellExample(new Coxeter('B', 2), [1, 2]);
  expect(() => leftCellWGraph(unequal, [])).toThrow(/equal weight/);
});

it('decodes one-based repetitions and asymmetric weights, preserving invisible edges', () => {
  const W = new Coxeter('A', 2);
  const input: ChevieWGraph = [
    [[1], 1, [2], 1],
    [
      [
        [2, 3],
        [
          [1, 2],
          [3, 4],
        ],
      ],
      [
        1,
        [
          [1, 3],
          [2, 4],
        ],
      ],
    ],
  ];
  const graph = wGraphFromChevie(W, input);
  expect(graph.descents).toEqual([[0], [0], [1], [1]]);
  expect(graph.edges).toHaveLength(4);
  expect(dualWGraph(dualWGraph(graph))).toEqual(graph);
  expect(wGraphFromChevie(W, toChevieWGraph(graph))).toEqual(graph);
  const R = wGraphRepresentation(new HeckeAlgebra(W, q), graph);
  expect(R.character().constituents).toEqual([1, 1]);
  for (const value of [
    R,
    R.generators,
    graph,
    graph.edges,
    graph.edges[0],
    graph.descents,
    graph.descents[1],
  ]) {
    expect(Object.isFrozen(value)).toBe(true);
  }
});

it('checks formal braids even at zero and rejects stale indices, unequal pairs and bad roots', () => {
  const W = new Coxeter('A', 2);
  const graph = wGraph(W, [[0], [1]], [{ x: 0, y: 1, xy: 1 }]);
  const H = new HeckeAlgebra(W, q);
  const R = wGraphRepresentation(H, graph);
  const other = new HeckeAlgebra(W, q);
  expect(() => R.trace([-1])).toThrow(RangeError);
  expect(() => R.trace(other.one)).toThrow(/parent/);
  expect(() => R.character(heckeCharacterTable(other))).toThrow(/parent/);
  expect(() => wGraphRepresentation(H, graph, { rootParameter: 1 })).toThrow(/square/);
  expect(() => wGraphRepresentation(new HeckeAlgebra(W), graph)).toThrow(/rootParameter/);
  const broken = wGraph(W, [[0], [1]], []);
  expect(() => wGraphRepresentation(new HeckeAlgebra(W, 0), broken)).toThrow(/braid/);
  expect(() => wGraphRepresentation(new HeckeAlgebra(new Coxeter('A', 2), q), graph)).toThrow(
    /group/,
  );
  const B = new Coxeter('B', 2);
  expect(() =>
    wGraphRepresentation(
      new HeckeAlgebra(B, [
        [q, -1],
        [q.pow(2), -1],
      ]),
      wGraph(B, [[]], []),
    ),
  ).toThrow(/equal/);
  for (const data of [
    [[], []],
    [[1], []],
    [[[0]], []],
    [[[3]], []],
    [[[1, 1]], []],
    [[[1], 0], []],
    [[[1]], [[1, [[1, 1]]]]],
    [[[1]], [[1, [[1, 2]]]]],
    [
      [[1], [2]],
      [
        [
          1,
          [
            [1, 2],
            [2, 1],
          ],
        ],
      ],
    ],
  ] as const) {
    expect(() => wGraphFromChevie(W, data)).toThrow(RangeError);
  }
});

it('uses the chosen homogeneous square root and verifies the specialized expansion', () => {
  const W = new Coxeter('A', 2);
  const graph = wGraph(W, [[0], [1]], [{ x: 0, y: 1, xy: 1 }]);
  const b = P.variable('b').add(1);
  const H = new HeckeAlgebra(
    W,
    W.rank.map(() => [b.mul(q).neg(), b] as const),
  );
  const R = wGraphRepresentation(H, graph);
  expect(R.rootParameter).toEqual(b.mul(v).neg());
  expect(R.trace([0, 1])).toEqual(b.pow(2).mul(q).neg());
  expect(R.character().constituents).toEqual([1]);
  const other = wGraphRepresentation(H, graph, { rootParameter: b.mul(v) });
  expect(other.generator(0)[0][1]).toEqual(b.mul(v));
  expect(other.character().values).toEqual(R.character().values);
  const zeroGraph = wGraphRepresentation(new HeckeAlgebra(W, 0), graph);
  expect(zeroGraph.character().constituents).toEqual([1]);
});

it('preserves exact directed rational weights when canonicalizing reversed endpoints', () => {
  const W = new Coxeter('A', 2);
  const graph = wGraph(W, [[0], [1]], [{ x: 1, y: 0, xy: new Rational(1, 3), yx: 3 }]);
  const decoded = wGraphFromChevie(W, toChevieWGraph(graph));
  expect(decoded).toEqual(graph);
  const R = wGraphRepresentation(new HeckeAlgebra(W, q), decoded);
  expect(R.generator(0)[0][1]).toEqual(v.mul(3));
  expect(R.generator(1)[1][0]).toEqual(v.mul(new Rational(1, 3)));
  expect(R.character().constituents).toEqual([1]);
  for (const b of [0, 1]) {
    const A = new HeckeAlgebra(
      W,
      W.rank.map(() => [b, 0] as const),
    );
    const model = wGraphRepresentation(A, graph);
    expect(model.character().values).toEqual(heckeCharacterTable(A).values[1]);
  }
});
