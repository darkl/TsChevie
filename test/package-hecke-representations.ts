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

const A = hecke.MultivariateLaurentPolynomial.variable('A');
const B = hecke.MultivariateLaurentPolynomial.variable('B');
const reversed = new core.HeckeAlgebra(new Coxeter('C', 2), [
  [a, b],
  [A, B],
]);
const mixed: core.BipartitionRepresentation = models.bipartitionRepresentation(reversed, [
  [1],
  [1],
]);
const byRow = await hecke.heckeRepresentation(reversed, 1n);
assert.equal(byRow.kind, 'bipartition');
const pair: models.StandardBitableau = byRow.bitableau(1);
assert.deepEqual(pair, [[[2]], [[1]]]);
assert.deepEqual(mixed.generators, byRow.generators);
assert(mixed.trace([1, 0, 1, 0]).equals(A.mul(B).mul(a).mul(b).mul(-2)));
assert.deepEqual(byRow.character().constituents, [1]);
assert.equal(core.bipartitionRepresentation, models.bipartitionRepresentation);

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

const D = new Coxeter('D', 4);
const L = new hecke.HeckeAlgebra(
  D,
  D.rank.map(() => [a, b] as const),
);
const first: core.EvenSignedRepresentation = models.evenSignedRepresentation(L, [[2], [2]], 0);
const second = await hecke.heckeRepresentation(L, [8]);
assert.equal(second.kind, 'evenSigned');
assert.equal(second.parameter.degeneracy, 1);
assert.equal(second.label, '2-');
assert.equal(core.evenSignedRepresentation, models.evenSignedRepresentation);
const columns = core.heckeCharacterTable(L).classWords;
for (const [i, sign] of [
  [11, 1],
  [12, -1],
] as const) {
  assert(
    first
      .trace(columns[i])
      .sub(second.trace(columns[i]))
      .equals(a.sub(b).mul(a.pow(2)).mul(sign)),
  );
}
assert.deepEqual(first.character().constituents, [7]);
assert.deepEqual(second.character().constituents, [8]);

const G = new core.HeckeAlgebra(new Coxeter('G', 2), [
  [a.pow(2), -1],
  [b.pow(2), -1],
]);
const dihedral: models.HeckeModel = await models.heckeRepresentation(G, 4, {
  rootProduct: a.mul(b).neg(),
});
assert.equal(dihedral.kind, 'explicit');
const formulas: core.ExplicitHeckeRepresentation = dihedral;
assert.equal(formulas.parameter.family, 'G2');
assert(formulas.trace([0, 1]).equals(a.mul(b)));
assert.deepEqual(formulas.character().constituents, [4]);

const unequalF4 = new core.HeckeAlgebra(new Coxeter('F', 4), [
  [a, -1],
  [a, -1],
  [b, -1],
  [b, -1],
]);
const geck = await models.heckeRepresentation(unequalF4, 24);
assert.equal(geck.kind, 'explicit');
assert.equal(geck.parameter.family, 'F4');
assert.equal(geck.dimension, 16);
assert.deepEqual(geck.character().constituents, [24]);
assert.equal(geck.character().matrixColumns, undefined);

// GAP3 weylf4.g:470–517 and 538–602. Trace the off-table product
// T_0 T_1 T_2 T_3 T_2 T_1 using independent nonunit ordered roots.
const x = a.add(1),
  y = b.sub(1),
  z = A.add(1),
  t = B.sub(1);
const polynomialF4 = new core.HeckeAlgebra(new Coxeter('F', 4), [
  [x, y],
  [x, y],
  [z, t],
  [z, t],
]);
const long = x.mul(y).mul(x.add(y)),
  short = z.mul(t).mul(z.add(t));
for (const [index, trace] of [
  [15, long.mul(short).mul(2)],
  [20, x.pow(3).mul(short).neg()],
  [21, y.pow(3).mul(short).neg()],
  [22, z.pow(3).mul(long).neg()],
  [23, t.pow(3).mul(long).neg()],
] as const) {
  const R = await models.heckeRepresentation(polynomialF4, index);
  assert.equal(R.kind, 'explicit');
  assert(R.trace([0, 1, 2, 3, 2, 1]).equals(trace));
}

const E = new core.HeckeAlgebra(new Coxeter('E', 8), a.pow(2));
const exceptional = await models.heckeRepresentation(E, 61n, { rootParameter: a.neg() });
assert.equal(exceptional.kind, 'wgraph');
assert.equal(exceptional.graph.family, 'E8');
const col = core.heckeCharacterTable(E).column(105);
assert(exceptional.trace(col.word).equals(a.pow(7)));
console.log(
  'Installed Specht, bipartition, split D, G2 and F4 formulas, unit, product and on-demand E8 models passed',
);
