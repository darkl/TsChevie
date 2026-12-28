import assert from 'node:assert/strict';
import * as root from 'tschevie';
import * as hecke from 'tschevie/hecke';
import * as cosets from 'tschevie/hecke/cosets';
import { Coxeter } from 'tschevie/coxeter';
import { spets } from 'tschevie/rootdata';
import { HeckeAlgebra, MultivariateLaurentPolynomial as P } from 'tschevie/hecke/algebra';

assert.equal(cosets.heckeCosetTable, hecke.heckeCosetTable);
assert.equal(cosets.heckeCosetTable, root.heckeCosetTable);
const v = P.variable('v'),
  W = new Coxeter('A', 2),
  H = new HeckeAlgebra(W, v.pow(2));
const options: cosets.HeckeCosetOptions = { rootParameter: v };
const table: cosets.HeckeCosetTable = await cosets.heckeCosetTable(
  H,
  spets(W.datum, [1, 0]),
  options,
);
const extension: cosets.HeckeCosetExtension = table.extension(1);
const normalization: cosets.HeckeCosetNormalization = extension.normalizations[0];
assert.equal(normalization.preferredSign, -1);
assert.equal(normalization.fullTwistExponent, 3n);
assert(normalization.normalizingScalar.equals(v.pow(3)));
assert(table.value(1, 0).equals(v.pow(3).mul(-2)));
const model: cosets.HeckeCosetRepresentation = await extension.model();
assert.equal(model.dimension, 2);
assert(model.traceCoset([1]).equals(table.value(1, 2)));
assert(model.traceCoset(H.T([1, 1])).equals(extension.trace(H.T([1, 1]))));
assert.deepEqual(model.character().constituents, [1]);
const E = new Coxeter('E', 6),
  F = spets(
    E.datum,
    root
      .longestperm(E)
      .slice(0, 6)
      .map((r) => r - E.N),
  );
const exceptional = await cosets.heckeCosetTable(new HeckeAlgebra(E, v.pow(2)), F, {
  rootParameter: v,
});
assert.equal(exceptional.size, 25n);
assert.equal(exceptional.value(3, 1).toString(), '2');
console.log(
  'Installed generic Hecke coset traces, normalizations, sparse intertwiners and declarations passed',
);

const D = new Coxeter('D', 4);
const triality = await cosets.heckeCosetTable(
  new HeckeAlgebra(D, v.pow(2)),
  spets(D.datum, [1, 3, 2, 0]),
  { rootParameter: v },
);
const trialityModel = await triality.extension(6).model();
assert.equal(trialityModel.dimension, 8);
assert.equal(triality.size, 7n);
assert.equal(trialityModel.traceCoset(triality.column(5).word).toString(), '2*v^8');
assert.deepEqual(trialityModel.character().constituents, [Number(triality.row(6).ordinaryIndex)]);
console.log('Installed native triality traces, sparse matrices and preferred frame passed');
