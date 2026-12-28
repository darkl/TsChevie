import { expect, it } from 'vitest';
import {
  Coxeter,
  HeckeAlgebra,
  heckeCharacterTable,
  MultivariateLaurentPolynomial as P,
  irreducibleWGraph,
  wGraphRepresentation,
  dualWGraph,
  type HeckeRepresentationColumn,
  type HeckeRepresentationMatrix,
} from '../src/index.js';
import { e6HeckeReference } from './fixtures/HeckeE6Reference.ts';

const W = new Coxeter('E', 6);
const v = P.variable('v');
const H = new HeckeAlgebra(W, v.pow(2));

it('matches every Naruse E6 graph with the ordered Geck trace polynomials and labels', () => {
  const table = heckeCharacterTable(H);
  const reference = e6HeckeReference();
  const duals: number[][] = [];
  for (const [i, label] of reference.rowLabels.entries()) {
    const graph = irreducibleWGraph(W, i);
    expect(graph.family).toBe('E6');
    expect(graph.index).toBe(i);
    expect(graph.label).toBe(label);
    expect(graph.parameter).toEqual(table.row(i).parameter);
    expect(graph.descents.length).toBe(reference.rowParameters[i][0]);
    if (graph.dualOf !== undefined) {
      duals.push([i, graph.dualOf]);
      const source = dualWGraph(irreducibleWGraph(W, graph.dualOf));
      expect(graph.descents).toEqual(source.descents);
      expect(graph.edges).toEqual(source.edges);
    }
    const R = wGraphRepresentation(H, graph);
    const chi = R.character(table);
    expect(chi.constituents, label).toEqual([i]);
    expect(chi.values, label).toEqual(table.values[i]);
    for (const [j, p] of reference.normalized[i].entries()) {
      const expected = new P(
        p.coefficients.map((c, k) => ({
          powers: [['v', 2 * (p.valuation + k)]],
          coefficient: BigInt(c),
        })),
      );
      expect(chi.values[j].equals(expected), label + ' at ' + reference.columnLabels[j]).toBe(true);
    }
  }
  expect(duals).toEqual([
    [1, 0],
    [4, 3],
    [7, 6],
    [9, 8],
    [11, 10],
    [13, 12],
    [15, 14],
    [20, 19],
    [22, 21],
    [24, 23],
  ]);
}, 30000);

it('keeps the one-way edges and both square-root choices in the degree-90 source graph', () => {
  const graph = irreducibleWGraph(W, 18);
  // weyle6.jl, one-based (36,24) has μ = (−1,0), (21,38) has μ = (1,0).
  for (const r of [v, v.neg()]) {
    const R = wGraphRepresentation(H, graph, { rootParameter: r });
    expect(R.column([3], 23)).toContainEqual({ row: 35, coefficient: r.neg() });
    expect(R.column([1], 35).some((e) => e.row === 23)).toBe(false);
    expect(R.column([1], 37)).toContainEqual({ row: 20, coefficient: r });
    expect(R.trace(heckeCharacterTable(H).classWords[1])).toEqual(
      heckeCharacterTable(H).value(18, 1),
    );
  }
});

it('transports vertex descents to the recognized E6 frame and keeps native vertex order', () => {
  const order = [4, 3, 0, 2, 5, 1];
  const moved = new Coxeter(order.map((i) => order.map((j) => W.cartan[i][j])));
  const frame = moved.cartantype[0][1];
  const A = new HeckeAlgebra(
    moved,
    moved.rank.map(() => [v, v.pow(-1).neg()] as const),
  );
  const graph = irreducibleWGraph(moved, 3);
  expect(graph.descents).toEqual(frame.map((s) => [s]));
  const R = wGraphRepresentation(A, graph);
  for (const [i, s] of frame.entries()) {
    for (const j of W.rank) {
      const entries: HeckeRepresentationColumn = R.column([s], j);
      const expected = i === j ? v.pow(-1).neg() : v;
      expect(entries).toContainEqual({ row: j, coefficient: expected });
      if (W.cartan[i][j] === -1) {
        expect(entries).toContainEqual({ row: i, coefficient: P.of(1) });
      }
    }
  }
  expect(R.character().constituents).toEqual([3]);
  expect(() => irreducibleWGraph(moved, 25)).toThrow(/E6/);
  expect(() => irreducibleWGraph(new Coxeter('E', 7), 0)).toThrow(/catalog/);
});

/** The dense matrix products use the generic Laurent kernel. They exercise
 * the sparse generator columns independently of the formal braid validator. */
function sameMatrix(A: HeckeRepresentationMatrix, B: HeckeRepresentationMatrix): boolean {
  return A.every((row, i) => row.every((value, j) => value === B[i][j] || value.equals(B[i][j])));
}

it('satisfies the quadratic and all 15 independent E6 braid checks on every row', () => {
  // Bourbaki node 2 is at 4. Give the five bonds explicitly so that the
  // expected alternating lengths are independent of the converter.
  const bonds = ['0,2', '1,3', '2,3', '3,4', '4,5'];
  for (let i = 0; i < 25; i++) {
    const R = wGraphRepresentation(H, irreducibleWGraph(W, i));
    for (const t of W.rank) {
      expect(sameMatrix(R.matrix([t, t]), R.matrix(H.T([t, t]))), 'quadratic ' + i + ',' + t).toBe(
        true,
      );
      for (let s = 0; s < t; s++) {
        const pair = s + ',' + t;
        let left = [s, t];
        let right = [t, s];
        if (bonds.includes(pair)) {
          left = [s, t, s];
          right = [t, s, t];
        }
        expect(sameMatrix(R.matrix(left), R.matrix(right)), 'braid ' + i + ',' + pair).toBe(true);
      }
    }
  }
}, 30000);
