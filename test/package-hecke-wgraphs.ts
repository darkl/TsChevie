import assert from 'node:assert/strict';
import * as core from 'tschevie';
import * as hecke from 'tschevie/hecke';
import { Coxeter } from 'tschevie/coxeter';

const v = hecke.MultivariateLaurentPolynomial.variable('v');
const W = new Coxeter('F', 4);
const H = new core.HeckeAlgebra(W, v.pow(2));
const graph: hecke.StoredWGraph = core.irreducibleWGraph(W, 16);
const R: core.WGraphRepresentation = hecke.wGraphRepresentation(H, graph);
const rep: core.HeckeRepresentation = R;
assert.equal(graph.parameter.degree, 4);
assert.equal(R.convention, 'table');
assert(rep.generator(1)[1][2].equals(v.neg()));
assert(rep.generator(2)[2][1].equals(v.mul(-2)));
const chi: hecke.HeckeRepresentationCharacter = rep.character();
assert.deepEqual(chi.constituents, [16]);
assert.deepEqual(chi.values, core.heckeCharacterTable(H).values[16]);
const encoded: core.ChevieWGraph = hecke.toChevieWGraph(core.dualWGraph(graph));
const dual = core.wGraphRepresentation(H, hecke.wGraphFromChevie(W, encoded));
assert.deepEqual(dual.character().constituents, [19]);

const S = new core.HeckeAlgebra(new Coxeter('A', 2), v.pow(2));
const cells = new hecke.KazhdanLusztigCells(new core.KazhdanLusztigBasis(S, [1, 1]));
const cell: core.LeftCellWGraph = hecke.leftCellWGraph(cells, [0]);
const quotient = core.wGraphRepresentation(S, cell);
assert.deepEqual(quotient.generators, cells.leftCellRepresentation([0], 'sign-dual').generators);
assert.equal(quotient.trace([0, 1]).toString(), '-v^2');
assert.equal(hecke.wGraph, core.wGraph);
const E = new core.HeckeAlgebra(new Coxeter('E', 6), v.pow(2));
const e6: core.StoredWGraph = hecke.irreducibleWGraph(E.group, 18);
assert.equal(e6.family, 'E6');
const indexed: hecke.IndexedHeckeRepresentation = core.wGraphRepresentation(E, e6);
const sparse: core.HeckeRepresentationColumn = indexed.column([3], 23);
assert(sparse.find((e) => e.row === 35)?.coefficient.equals(v.neg()));
assert.deepEqual(indexed.character().constituents, [18]);
console.log(
  'Installed F4 and E6 graphs, indexed action, Curtis duality and A2 cell conversion passed',
);
