import assert from 'node:assert/strict';
import * as root from 'tschevie';
import * as hecke from 'tschevie/hecke';
import * as ordinary from 'tschevie/weyl';
import { Coxeter } from 'tschevie/coxeter';
import { spets } from 'tschevie/rootdata';

assert.equal(ordinary.weylCharacterTable, root.weylCharacterTable);
assert.equal(ordinary.weylCharacterTable, hecke.weylCharacterTable);
const T: ordinary.WeylCharacterTable = await ordinary.weylCharacterTable(new Coxeter('A', 3));
const square: ordinary.WeylClassFunction = T.character(1).tensor(T.character(1));
const decomposition: ordinary.WeylConstituent[] = [...square.decompose()];
assert.deepEqual(
  decomposition.map((x) => [x.index, x.multiplicity]),
  [
    [1n, 1n],
    [2n, 1n],
    [3n, 1n],
    [4n, 1n],
  ],
);
assert(square.degree.equals(9));
assert(square.scalarProduct(T.character(2)).equals(1));
assert.equal(
  T.power(T.classIndex({ family: 'A', partition: [4] }), 2),
  T.classIndex({ family: 'A', partition: [2, 2] }),
);
const rational: ordinary.WeylCoefficient[] = [...T.classFunction([1, 0, 0, 0, 0]).coefficients()];
assert(rational[0].multiplicity.equals(new root.Rational(1, 24)));
assert.throws(() => [...T.classFunction([1, 0, 0, 0, 0]).decompose()], RangeError);
const product = await ordinary.weylCharacterTable(new Coxeter('D', 2));
const generic = hecke.heckeCharacterTable(new hecke.HeckeAlgebra(product.group, 1));
assert.equal(product.rowIndex(generic.row([1, 0]).parameter), 2n);
assert.equal(product.value([1n, 0n], [1, 1]), -1n);
const E8 = await ordinary.weylCharacterTable(new Coxeter('E', 8));
assert.equal(E8.size, 112n);
assert.equal(E8.value(61, 0), 4096n);
assert.equal(E8.power(64, 30), 0n);
assert.equal(E8.classIndex(E8.column(64).parameter), 64n);
const unit = await ordinary.weylCharacterTable(new Coxeter([]));
assert.deepEqual(
  [...unit.constant(3).decompose()].map((c) => c.multiplicity),
  [3n],
);
const fusion: ordinary.WeylClassFusion = await ordinary.weylSubgroupFusion(T, [0, 2]);
assert.equal(root.weylSubgroupFusion, ordinary.weylSubgroupFusion);
assert.equal(hecke.weylClassFusion, ordinary.weylClassFusion);
assert.deepEqual(fusion.images, [0n, 1n, 1n, 2n]);
assert.equal(T.classOf([0, 1, 2]), T.classIndex({ family: 'A', partition: [4] }));
assert.equal(fusion.inductionCoefficient(3, 4), 1n);
const induced = fusion.induce(fusion.source.constant(1));
assert(induced.degree.equals(6));
assert.deepEqual(
  [...induced.decompose()].map((c) => c.label),
  ['22', '31', '4'],
);
console.log(
  'Installed ordinary Weyl tables, power maps, rational scalar products and exact tensor decompositions passed',
);

assert.equal(ordinary.weylCosetCharacters, root.weylCosetCharacters);
assert.equal(ordinary.weylCosetCharacters, hecke.weylCosetCharacters);
const preferred: ordinary.WeylCosetCharacters = await ordinary.weylCosetCharacters(
  spets(new Coxeter('D', 4).datum, [1, 3, 2, 0]),
);
const extension: ordinary.PreferredWeylExtension = preferred.extension(10);
assert.equal(extension.trace([0]), 1n);
const model: ordinary.PreferredWeylModel = await extension.model();
assert.equal(model.traceCoset([0, 2]).toString(), '0');
assert.equal(model.character().constituents[0], 10);
assert.equal(model.phiColumn(0).length > 0, true);
console.log('Installed preferred ordinary coset extensions and sparse intertwiners passed');

assert.equal(ordinary.weylCosetTable, root.weylCosetTable);
assert.equal(ordinary.weylCosetTable, hecke.weylCosetTable);
const coset: ordinary.WeylCosetTable = await ordinary.weylCosetTable(preferred.coset);
assert.equal(coset.row(4).ordinaryIndex, 10n);
assert.equal(coset.classOf(coset.column(4).word), 4n);
assert.equal(coset.column(4).order, 12n);
assert.equal(coset.value(4, 0), 1n);
const cube: ordinary.WeylCosetPowerMap = await coset.powerMap(3);
assert.equal(cube.target.characters.diagramOrder, 1);
assert.equal(cube.target.size, 13n);
assert.equal(cube.image(1), 0n);
const inverse: ordinary.WeylCosetPower = await coset.power(4, -1);
assert.equal(inverse.exponent, -1n);
assert.equal(inverse.table.column(inverse.index).order, 12n);
console.log('Installed native coset axes, recognition and explicit power targets passed');
