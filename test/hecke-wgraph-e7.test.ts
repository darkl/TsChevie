import { it, expect } from 'vitest';
import {
  Coxeter,
  HeckeAlgebra,
  MultivariateLaurentPolynomial as P,
  heckeCharacterTable,
  loadIrreducibleWGraph,
  wGraphRepresentation,
  irreducibleWGraph,
  dualWGraph,
} from '../src/index.js';

const W = new Coxeter('E', 7);
const v = P.variable('v');
const H = new HeckeAlgebra(W, v.pow(2));
const table = heckeCharacterTable(H);

it('selects exactly the indicated native E7 graph, including forward dual references', async () => {
  let count = 0;
  for (const [i, label] of table.rowLabels.entries()) {
    const graph = await loadIrreducibleWGraph(W, i);
    expect(graph.family).toBe('E7');
    expect(graph.label).toBe(label);
    expect(graph.parameter).toEqual(table.row(i).parameter);
    expect(graph.descents.length).toBe(graph.parameter.degree);
    if (graph.dualOf !== undefined) {
      count++;
      const source = await loadIrreducibleWGraph(W, graph.dualOf);
      expect(source.dualOf).toBeUndefined();
      const dual = dualWGraph(source);
      expect(graph.edges).toEqual(dual.edges);
      expect(graph.descents).toEqual(dual.descents);
    }
    const R = wGraphRepresentation(H, graph);
    expect(R.trace([0])).toEqual(table.value(i, 31));
  }
  expect(count).toBe(30);
}, 20000);

it('distinguishes the ordered 512-dimensional rows at both signs of the root', async () => {
  const negative = heckeCharacterTable(H, { rootParameter: v.neg() });
  for (const i of [58, 59]) {
    const graph = await loadIrreducibleWGraph(W, i);
    expect(graph.parameter.degree).toBe(512);
    const plus = wGraphRepresentation(H, graph);
    const minus = wGraphRepresentation(H, graph, { rootParameter: v.neg() });
    for (const j of [51, 54]) {
      expect(plus.trace(table.classWords[j])).toEqual(table.value(i, j));
      expect(minus.trace(table.classWords[j])).toEqual(negative.value(i, j));
      expect(negative.value(i, j)).toEqual(table.value(117 - i, j));
      expect(negative.value(i, j).equals(table.value(i, j))).toBe(false);
    }
  }
});

it('uses the ambient E7 generator frame and also serves the synchronous catalogs', async () => {
  const order = [6, 0, 3, 1, 5, 2, 4];
  const moved = new Coxeter(order.map((i) => order.map((j) => W.cartan[i][j])));
  const g = await loadIrreducibleWGraph(moved, 3);
  expect(g.descents).toEqual(moved.cartantype[0][1].map((i) => [i]));
  const shifted = wGraphRepresentation(new HeckeAlgebra(moved, 1), g);
  expect(shifted.character().constituents).toEqual([3]);
  for (const group of [new Coxeter('F', 4), new Coxeter('E', 6)]) {
    expect(await loadIrreducibleWGraph(group, 2)).toEqual(irreducibleWGraph(group, 2));
  }
  for (const i of [NaN, 60, -1, 0.5]) {
    await expect(loadIrreducibleWGraph(W, i)).rejects.toThrow(/E7/);
  }
  await expect(loadIrreducibleWGraph(new Coxeter('E', 8), 0)).rejects.toThrow(/catalog/);
});

it('satisfies all quadratic and braid relations on the 512-dimensional generator columns', async () => {
  const graph = await loadIrreducibleWGraph(W, 59);
  const R = wGraphRepresentation(H, graph);
  // The first two one-based vertices in the literal have descents {4}
  // and {1,4}. The first unit edge changes direction in the Curtis dual.
  const dual = wGraphRepresentation(H, await loadIrreducibleWGraph(W, 58));
  expect(R.column([0], 0)).toContainEqual({ row: 1, coefficient: v });
  expect(dual.column([0], 1)).toContainEqual({ row: 0, coefficient: v.neg() });

  // Public generator columns only. Multiply with the general Laurent
  // arithmetic, independently of the integer-vector product and validator.
  const basis = Array.from({ length: R.dimension }, (_, i) => i);
  const matrices = W.rank.map((s) => basis.map((j) => R.column([s], j)));
  type Vector = Map<number, P>;
  function apply(s: number, x: Vector): Vector {
    const y: Vector = new Map();
    for (const [j, c] of x) {
      for (const { row, coefficient } of matrices[s][j]) {
        const value = coefficient.mul(c).add(y.get(row) ?? 0);
        if (value.isZero) {
          y.delete(row);
        } else {
          y.set(row, value);
        }
      }
    }
    return y;
  }
  function same(x: Vector, y: Vector): boolean {
    return x.size === y.size && [...x].every(([row, c]) => y.get(row)?.equals(c));
  }
  const q = v.pow(2);
  const bonds = ['0,2', '1,3', '2,3', '3,4', '4,5', '5,6'];
  for (const j of basis) {
    const e: Vector = new Map([[j, P.of(1)]]);
    const vectors = W.rank.map((s) => apply(s, e));
    for (const t of W.rank) {
      // T_t² e_j = (q−1) T_t e_j + q e_j. With indeterminate q
      // the resulting diagonal is 1 or q² and no entry vanishes.
      const square: Vector = new Map();
      for (const [i, c] of vectors[t]) {
        square.set(i, c.mul(q.sub(1)));
      }
      square.set(j, (square.get(j) ?? P.of(0)).add(q));
      if (!same(apply(t, vectors[t]), square)) {
        throw new Error('Quadratic relation for ' + t + ' at column ' + j);
      }
      for (let s = 0; s < t; s++) {
        const st = apply(s, vectors[t]),
          ts = apply(t, vectors[s]);
        let equal: boolean;
        if (bonds.includes(s + ',' + t)) {
          equal = same(apply(s, ts), apply(t, st));
        } else {
          equal = same(st, ts);
        }
        if (!equal) {
          throw new Error('Braid relation for ' + s + ',' + t + ' at column ' + j);
        }
      }
    }
  }
}, 20000);
