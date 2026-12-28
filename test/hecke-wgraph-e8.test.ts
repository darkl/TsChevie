import { expect, it } from 'vitest';
import {
  Coxeter,
  HeckeAlgebra,
  MultivariateLaurentPolynomial as P,
  heckeCharacterTable,
  irreducibleWGraph,
  loadIrreducibleWGraph,
  wGraphRepresentation,
  dualWGraph,
} from '../src/index.js';

const W = new Coxeter('E', 8);
const v = P.variable('v');
const H = new HeckeAlgebra(W, v.pow(2));
const table = heckeCharacterTable(H);

it('resolves inline, external and Curtis-dual E8 rows in the transported generator frame', async () => {
  const order = [4, 2, 7, 3, 6, 0, 5, 1];
  const moved = new Coxeter(order.map((i) => order.map((j) => W.cartan[i][j])));
  const frame = moved.cartantype[0][1];
  const A = new HeckeAlgebra(moved, v.pow(2));
  const native = heckeCharacterTable(A);
  const reflection = await loadIrreducibleWGraph(moved, 67);
  expect(reflection.descents).toEqual(frame.map((i) => [i]));
  const R = wGraphRepresentation(A, reflection);
  expect(R.column([frame[0]], 2)).toContainEqual({ row: 0, coefficient: v });
  for (const [j, word] of native.classWords.entries()) {
    expect(R.trace(word)).toEqual(native.value(67, j));
  }

  const literal = await loadIrreducibleWGraph(moved, 9);
  expect(literal.parameter.degree).toBe(84);
  const dual = await loadIrreducibleWGraph(moved, 10);
  expect(dual.family).toBe('E8');
  expect(dual.dualOf).toBe(9);
  expect(dual.label).toBe(native.rowLabels[10]);
  expect(dual.edges).toEqual(dualWGraph(literal).edges);
  expect(dual.descents).toEqual(dualWGraph(literal).descents);
  expect((await loadIrreducibleWGraph(W, 111)).dualOf).toBe(110);
  for (const i of [NaN, -1, 0.5, 112]) {
    await expect(loadIrreducibleWGraph(W, i)).rejects.toThrow(/E8/);
  }
  expect(() => irreducibleWGraph(W, 67)).toThrow(/catalog/);
}, 15000);

it('distinguishes directed source edges and the two opposite root choices on both 4096 pairs', async () => {
  const negative = heckeCharacterTable(H, { rootParameter: v.neg() });
  // The two literals are rep4096b and rep4096a in that order. These are
  // zero-based coordinates from their first asymmetric edge blocks.
  for (const [i, s, x, y, weight, sign] of [
    [61, 2, 3433, 365, -4, -1],
    [104, 1, 3105, 384, -2, 1],
  ]) {
    const graph = await loadIrreducibleWGraph(W, i);
    expect(graph.label).toBe(table.rowLabels[i]);
    expect(graph.parameter.degree).toBe(4096);
    const action = wGraphRepresentation(H, graph);
    const reverse = wGraphRepresentation(H, graph, { rootParameter: v.neg() });
    expect(action.column([s], y)).toContainEqual({ row: x, coefficient: v.mul(weight) });
    expect(reverse.column([s], y)).toContainEqual({ row: x, coefficient: v.mul(-weight) });
    expect(action.trace(table.classWords[105])).toEqual(v.pow(7).mul(sign));
    expect(reverse.trace(table.classWords[105])).toEqual(v.pow(7).mul(-sign));
    const dual = await loadIrreducibleWGraph(W, i + 1);
    expect(dual.dualOf).toBe(i);
    const D = wGraphRepresentation(H, dual);
    expect(D.column([s], x)).toContainEqual({ row: y, coefficient: v.mul(-weight) });
    expect(D.trace(table.classWords[105])).toEqual(table.value(i + 1, 105));
    for (const j of [64, 105]) {
      expect(negative.value(i, j)).toEqual(table.value(165 - i, j));
      expect(negative.value(i + 1, j)).toEqual(table.value(166 - i, j));
    }
  }
}, 30000);
