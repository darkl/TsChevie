import assert from 'node:assert/strict';
import * as core from 'tschevie';
import * as hecke from 'tschevie/hecke';
import { Coxeter } from 'tschevie/coxeter';

const P = hecke.MultivariateLaurentPolynomial;
const W = new Coxeter('E', 8);
const q = P.variable('q');
const table = hecke.heckeCharacterTable(new core.HeckeAlgebra(W));
assert(table instanceof core.HeckeCharacterTable);
assert.equal(table.family, 'E8');
assert.equal(table.order, 696729600n);
assert.equal(table.rowLabels[61], '\\phi_{4096,12}');
assert.equal(table.rowLabels[104], '\\phi_{4096,11}');
assert.deepEqual(table.classWords[64], [0, 1, 2, 3, 4, 5, 6, 7]);
assert(table.value(67, 65).equals(q.mul(7).sub(1)));
assert(table.value(61, 65).equals(q.mul(2304).sub(1792)));
assert.throws(() => table.value(61, 103), /rootParameter/);
assert.throws(() => table.values, /rootParameter/);
assert.equal(table.schurElements.length, 112);
assert(table.schurElement(61).equals(table.schurElement(104)));

const v = P.variable('v');
const H = new hecke.HeckeAlgebra(W, v.pow(2));
const plus = core.heckeCharacterTable(H, { rootParameter: v });
const minus = hecke.heckeCharacterTable(H, { rootParameter: v.neg() });
assert(plus.value(61, 1).equals(v.pow(135).mul(4096)));
assert(plus.value(62, 1).equals(v.pow(105).mul(4096)));
assert(plus.value(61, 64).equals(v.pow(9).neg()));
assert(minus.value(61, 64).equals(v.pow(9)));
assert(plus.value(61, 103).equals(v.pow(12).sub(v.pow(10)).add(v.pow(9))));
assert.deepEqual(plus.rowLabels, minus.rowLabels);
assert.deepEqual(plus.values[61], minus.values[104]);
assert.deepEqual(plus.values[62], minus.values[105]);
assert(Object.isFrozen(plus.values[61]));
const group = core.heckeCharacterTable(new core.HeckeAlgebra(W, 1));
assert.equal(group.schurElement(61).toString(), '170100');
assert.equal(group.value(61, 1).toString(), '4096');
assert.equal(group.value(104, 1).toString(), '-4096');
console.log(
  'Installed E8 ordered traces, splitting choices, Schurs and root/subpath imports passed',
);
