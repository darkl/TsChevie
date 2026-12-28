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
const W7 = new Coxeter('E', 7);
const H7 = new core.HeckeAlgebra(W7, v.pow(2));
const e7: hecke.StoredWGraph = await core.loadIrreducibleWGraph(W7, 58);
assert.equal(e7.family, 'E7');
assert.equal(e7.dualOf, 59);
assert.equal(hecke.loadIrreducibleWGraph, core.loadIrreducibleWGraph);
const table = hecke.heckeCharacterTable(H7);
const word = table.classWords[54];
assert(!table.value(58, 54).equals(table.value(59, 54)));
assert(hecke.wGraphRepresentation(H7, e7).trace(word).equals(table.value(58, 54)));
const other = core.wGraphRepresentation(H7, e7, { rootParameter: v.neg() });
assert(other.trace(word).equals(table.value(59, 54)));
const W8 = new Coxeter('E', 8);
const H8 = new hecke.HeckeAlgebra(W8, v.pow(2));
const e8: core.StoredWGraph = await hecke.loadIrreducibleWGraph(W8, 61);
assert.equal(e8.family, 'E8');
const action = core.wGraphRepresentation(H8, e8);
const E8 = hecke.heckeCharacterTable(H8);
const result = action.character(E8);
assert.deepEqual(result.constituents, [61]);
assert.deepEqual(result.matrixColumns, [0, 65, 3, 7, 6, 13, 27, 64]);
assert.equal(result.values.length, 112);
assert(result.values[1].equals(E8.value(61, 1)));
assert(action.trace(E8.classWords[105]).equals(v.pow(7).neg()));
assert(
  action
    .column([2], 365)
    .find((x) => x.row === 3433)
    ?.coefficient.equals(v.mul(-4)),
);
console.log(
  'Installed F4/E6/E7/E8 graphs, indexed action, root choices, duality and A2 cell conversion passed',
);
