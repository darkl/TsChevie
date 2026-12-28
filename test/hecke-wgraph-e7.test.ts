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
