import assert from 'node:assert/strict';
import * as core from 'tschevie';
import * as hecke from 'tschevie/hecke';
import { Coxeter } from 'tschevie/coxeter';

const P = hecke.MultivariateLaurentPolynomial;
const x = P.variable('x');
const y = P.variable('y');
const W = new Coxeter([
  [2, 0, -1],
  [0, 2, 0],
  [-1, 0, 2],
]);
const H = new core.HeckeAlgebra(W, [
  [x, -1],
  [y, -1],
  [x, -1],
]);
const T = hecke.heckeCharacterTable(H);
assert(T instanceof core.HeckeCharacterTable);
assert.equal(T.family, 'product');
assert.equal(T.order, 12n);
assert.equal(T.size, 6n);
assert.deepEqual(T.factorSizes, [3, 2]);
const row = T.row([1, 1]);
assert.equal(row.label, '21,2');
assert.deepEqual(row.parameter, {
  family: 'product',
  kind: 'character',
  indices: [1, 1],
  factors: [
    { family: 'A', partition: [2, 1] },
    { family: 'A', partition: [2] },
  ],
});
const column = T.column(5n);
assert.deepEqual(column.word, [0, 2, 1]);
assert.equal(column.classSize, 2n);
assert.equal(column.centralizer, 6n);
const entry = T.value([1, 1], [2, 1]);
assert(entry.equals(x.mul(y).neg()));
assert.equal(entry, T.values[3][5]);
const schur = T.schurElement(3n);
assert(schur.equals(x.add(1).add(x.pow(-1)).mul(y.add(1))));
assert.equal(T.schurElements[3], schur);
assert.deepEqual(core.schurElements(H), T.schurElements);
assert.throws(() => T.value([1], [2, 1]), RangeError);
assert.throws(() => T.row(T.size), RangeError);

const ordinary = core.heckeCharacterTable(new hecke.HeckeAlgebra(W, 1));
assert(ordinary.value(3, 0).equals(2));
assert(ordinary.value(3n, 5n).equals(-1));
assert(ordinary.schurElement([1, 1]).equals(6));
const unit = new hecke.HeckeCharacterTable(new core.HeckeAlgebra(new Coxeter([])), { factors: [] });
assert(unit.value([], []).equals(1));
assert(unit.schurElement([]).equals(1));

const G = new Coxeter([
  [2, -3, 0, 0],
  [-1, 2, 0, 0],
  [0, 0, 2, -3],
  [0, 0, -1, 2],
]);
const pair = [
  [x.pow(2), -1],
  [y.pow(2), -1],
] as const;
const r = x.mul(y);
const split = core.heckeCharacterTable(new core.HeckeAlgebra(G, [...pair, ...pair]), {
  rootProduct: r,
  factors: [{}, { rootProduct: r.neg() }],
});
assert(split.value([4, 4], [3, 3]).equals(r.pow(2).neg()));
assert(split.value([4, 5], [3, 3]).equals(r.pow(2)));
console.log(
  'Installed product traces, Weyl values, Schurs, component choices and both entry points passed',
);
