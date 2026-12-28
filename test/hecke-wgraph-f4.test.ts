import { expect, it } from 'vitest';
import { readFixture, requiredFixture } from './fixtures/FixtureIO.ts';
import {
  Coxeter,
  HeckeAlgebra,
  heckeCharacterTable,
  MultivariateLaurentPolynomial as P,
  dualWGraph,
  irreducibleWGraph,
  wGraphFromChevie,
  toChevieWGraph,
  wGraphRepresentation,
  type HeckeRepresentationMatrix,
} from '../src/index.js';

const v = P.variable('v');
const W = new Coxeter('F', 4);
const H = new HeckeAlgebra(W, v.pow(2));

it('matches all 25 ordered F4 polynomials from the independent character provider', () => {
  const table = heckeCharacterTable(H);
  const fixture = readFixture(
    'hecke-f4-characters.json',
    new URL('./fixtures/oracles/hecke-f4-characters.json', import.meta.url),
  );
  const native = requiredFixture(fixture.cases.find((c) => c.name === 'F4-equal'));
  expect(native.construction).toBe('native-table');
  expect(table.classWords).toEqual(fixture.classWords);
  expect(table.rowLabels).toEqual(fixture.rowLabels);
  for (const [i, label] of table.rowLabels.entries()) {
    const graph = irreducibleWGraph(W, i);
    const R = wGraphRepresentation(H, graph);
    expect(graph.index).toBe(i);
    expect(graph.label).toBe(label);
    expect(graph.parameter).toEqual(table.row(i).parameter);
    expect(graph.descents.length).toBe(graph.parameter.degree);
    expect(R.dimension).toBe(graph.parameter.degree);
    const chi = R.character(table);
    expect(chi.constituents, label).toEqual([i]);
    expect(chi.values, label).toEqual(table.values[i]);
    // The native stored table uses q. Compare coefficients after q = v².
    const expected = native.values[i].map((p) => p.map(([[e], c]) => [[2 * e], c]));
    expect(
      chi.values.map((p) => p.toCanonical(['v'])),
      label,
    ).toEqual(expected);
    for (const s of W.rank) {
      expect(R.matrix([s, s])).toEqual(R.matrix(H.T([s, s])));
    }
    expect(R.character(table)).toBe(chi);
    expect(wGraphFromChevie(W, toChevieWGraph(graph)).edges).toEqual(graph.edges);
    if (graph.dualOf !== undefined) {
      const base = irreducibleWGraph(W, graph.dualOf);
      expect(graph.descents).toEqual(dualWGraph(base).descents);
      expect(graph.edges).toEqual(dualWGraph(base).edges);
    }
  }
}, 30000);

it('retains the ordered directed double edge and negative transpose in Naruse rows 17 and 20', () => {
  // Pinned weylf4.jl, WGraphs entry 17. On the 2--3 edge the two weights are -1,-2.
  const graph = irreducibleWGraph(W, 16);
  expect(graph.descents).toEqual([[0], [1], [2], [3]]);
  const R = wGraphRepresentation(H, graph);
  expect(R.convention).toBe('table');
  expect(R.generator(1)[1][2]).toEqual(v.neg());
  expect(R.generator(2)[2][1]).toEqual(v.mul(-2));
  const dual = wGraphRepresentation(H, irreducibleWGraph(W, 19));
  for (const [s, M] of R.generators.entries()) {
    const transpose: HeckeRepresentationMatrix = M.map((row, i) =>
      row.map((_, j) =>
        P.of(i === j ? 1 : 0)
          .mul(v.pow(2).sub(1))
          .sub(M[j][i]),
      ),
    );
    expect(dual.generator(s)).toEqual(transpose);
  }
  expect(wGraphRepresentation(H, graph, { rootParameter: v.neg() }).generator(2)[2][1]).toEqual(
    v.mul(2),
  );
  expect(dual.character().constituents).toEqual([19]);
});

it('transports both root lengths into a permuted frame and rejects absent catalogs', () => {
  const order = [2, 0, 3, 1];
  const moved = new Coxeter(order.map((i) => order.map((j) => W.cartan[i][j])));
  const A = new HeckeAlgebra(moved, 1);
  for (const i of [1, 4, 10, 16, 24]) {
    const R = wGraphRepresentation(A, irreducibleWGraph(moved, i));
    expect(R.character().constituents).toEqual([i]);
    const native = wGraphRepresentation(new HeckeAlgebra(W, 1), irreducibleWGraph(W, i));
    expect(R.generators).toEqual(order.map((j) => native.generator(j)));
  }
  for (const bad of [-1, 25, 1.5]) {
    expect(() => irreducibleWGraph(W, bad)).toThrow(RangeError);
  }
  expect(() => irreducibleWGraph(new Coxeter('A', 2), 0)).toThrow(/F4/);
});
