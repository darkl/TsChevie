import assert from 'node:assert/strict';
import * as core from 'tschevie';
import * as hecke from 'tschevie/hecke';
import * as models from 'tschevie/hecke/representation';
import { Coxeter } from 'tschevie/coxeter';

const a = hecke.MultivariateLaurentPolynomial.variable('a');
const b = hecke.MultivariateLaurentPolynomial.variable('b');
const H = new core.HeckeAlgebra(new Coxeter('A', 2), [
  [a, b],
  [a, b],
]);
const direct: core.SpechtRepresentation = models.spechtRepresentation(H, [2, 1]);
const selected: hecke.HeckeModel = await core.heckeRepresentation(H, [1]);
assert.equal(selected.kind, 'specht');
assert.deepEqual(selected.tableau(1), [[1, 3], [2]]);
assert(selected.trace([0, 1]).equals(a.mul(b)));
assert.deepEqual(selected.generators, direct.generators);
assert.deepEqual(selected.character().constituents, [1]);
assert.equal(core.heckeRepresentation, hecke.heckeRepresentation);
assert.equal(hecke.heckeRepresentation, models.heckeRepresentation);

const unit = await hecke.heckeRepresentation(new core.HeckeAlgebra(new Coxeter([])), []);
assert(unit.trace([]).equals(1));
const product = await hecke.heckeRepresentation(
  new core.HeckeAlgebra(new Coxeter('D', 2), [
    [a, b],
    [b, a],
  ]),
  [0, 1],
);
assert.equal(product.kind, 'product');
const tensor: core.HeckeProductModel = product;
assert.equal(tensor.index, 1n);
assert(tensor.trace([1, 0]).equals(b.pow(2)));
assert.deepEqual(tensor.character().constituents, [1]);

const E = new core.HeckeAlgebra(new Coxeter('E', 8), a.pow(2));
const exceptional = await models.heckeRepresentation(E, 61n, { rootParameter: a.neg() });
assert.equal(exceptional.kind, 'wgraph');
assert.equal(exceptional.graph.family, 'E8');
const col = core.heckeCharacterTable(E).column(105);
assert(exceptional.trace(col.word).equals(a.pow(7)));
console.log('Installed Specht, unit, product and on-demand E8 models passed');
