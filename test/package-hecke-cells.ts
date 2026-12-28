import assert from 'node:assert/strict';
import * as core from 'tschevie';
import * as hecke from 'tschevie/hecke';
import { Coxeter } from 'tschevie/coxeter';

const v = hecke.MultivariateLaurentPolynomial.variable('v');
const H = new core.HeckeAlgebra(new Coxeter('A', 2), v.pow(2));
const basis = new hecke.KazhdanLusztigBasis(H, [1, 1]);
const cells = new core.KazhdanLusztigCells(basis, { maximumElements: 6 });
const R: hecke.KazhdanLusztigCellRepresentation = cells.leftCellRepresentation([0]);
assert.deepEqual(R.cell, [[0], [1, 0]]);
assert.equal(R, cells.leftCellRepresentation([1, 0]));
assert(R.generator(0)[0][1].equals(v));
assert(R.generator(1)[1][0].equals(v));
assert(R.matrix([0, 1])[1][0].equals(v.neg()));
assert(R.trace(H.T([0, 1])).equals(v.pow(2).neg()));
assert(R.trace([0, 0]).equals(v.pow(4).add(1)));
assert(R.trace(H.basis([0, 0])).equals(2));
const table = core.heckeCharacterTable(H);
const chi: core.KazhdanLusztigCellCharacter = R.character(table);
assert.equal(chi.table, table);
assert.deepEqual(chi.multiplicities, [0, 1, 0]);
assert.deepEqual(chi.values, table.values[1]);
assert.deepEqual(cells.leftCellRepresentation([]).character().constituents, [0]);
assert.deepEqual(cells.leftCellRepresentation([], 'sign-dual').character().constituents, [2]);
assert(Object.isFrozen(chi.constituents));
assert(Object.isFrozen(R.generators[0][1]));

const B = new hecke.HeckeAlgebra(new Coxeter('B', 2), [
  [v, v.pow(-1).neg()],
  [v.pow(2), v.pow(-2).neg()],
]);
const weighted = new hecke.KazhdanLusztigCells(
  new core.KazhdanLusztigBasis(B, [1, 2], { normalization: 'normalized' }),
);
const M = weighted.leftCellRepresentation([1]);
assert(M.generator(1)[0][1].equals(v.add(v.pow(-1))));
assert.deepEqual(M.character().constituents, [1]);
assert.throws(() => R.character(M.character().table), /parent/);
const unit = new core.KazhdanLusztigCells(
  new core.KazhdanLusztigBasis(new hecke.HeckeAlgebra(new Coxeter([])), []),
).leftCellRepresentation([]);
assert.deepEqual(unit.generators, []);
assert(unit.character().values[0].equals(1));
const S4 = new Coxeter('A', 3);
assert.equal(hecke.kazhdanLusztigPolynomial, core.kazhdanLusztigPolynomial);
assert.deepEqual(hecke.kazhdanLusztigPolynomial(S4, [], [1, 0, 2, 1]).coefficients, [1n, 1n]);
const c = basis.basis([0], 'c');
assert(c.equals(H.generator(0).scale(v.pow(-1)).sub(v)));
const coords: readonly hecke.KazhdanLusztigTerm[] = basis.coordinates(H.T([0, 1, 0]), 'c');
assert(basis.expand(coords, 'c').equals(H.T([0, 1, 0])));
assert(basis.expand(basis.coordinates(c), 'cprime').equals(c));
const inverse = H.T([0, 1]).scale(v.pow(3)).inverse();
assert(inverse.mul(H.T([0, 1]).scale(v.pow(3))).equals(H.one));
assert(weighted.basis.normalizedCoefficient([1], [0, 1, 0]).variables.every((x) => x === 'v'));
assert.throws(() => weighted.basis.polynomial([], [0, 1]), /equal weights/);
for (const family of ['cprime', 'c', 'd', 'dprime'] as const) {
  const element = basis.basis([0, 1], family);
  const canonicalDual = basis.dualBasis([0, 1], family);
  assert(H.tracePairing(element, canonicalDual).equals(1));
  const expanded = basis.expand(basis.coordinates(H.T([0, 1]), family), family);
  assert(expanded.equals(H.T([0, 1])));
}
assert(H.trace(basis.basis([0, 1], 'c').mul(basis.basis([0, 1], 'd'))).isZero);
assert(H.tracePairing(basis.basis([0, 1], 'c'), basis.basis([1, 0], 'd')).equals(1));
assert.deepEqual(
  weighted.basis
    .coordinates(weighted.basis.basis([0], 'd'), 'd')
    .map((t) => t.coefficient.toString()),
  ['1'],
);
console.log(
  'Installed left-cell matrices, written products, weighted characters and both imports passed',
);
