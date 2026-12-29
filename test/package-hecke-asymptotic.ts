import assert from 'node:assert/strict';
import * as root from 'tschevie';
import * as hecke from 'tschevie/hecke';
import * as asymptotic from 'tschevie/hecke/asymptotic';
import { Coxeter } from 'tschevie/coxeter';
import { HeckeAlgebra, MultivariateLaurentPolynomial as P } from 'tschevie/hecke/algebra';
assert.equal(root.AsymptoticHeckeAlgebra, asymptotic.AsymptoticHeckeAlgebra);
assert.equal(hecke.heckeCharacterAsymptotics, asymptotic.heckeCharacterAsymptotics);
assert.equal(hecke.KazhdanLusztigBasis, asymptotic.KazhdanLusztigBasis);
assert.equal(root.lusztigHomomorphism, asymptotic.lusztigHomomorphism);
assert.equal(root.asymptoticCharacterTable, asymptotic.asymptoticCharacterTable);
assert.equal(hecke.AsymptoticLaurentElement, asymptotic.AsymptoticLaurentElement);
const W = new Coxeter('A', 2),
  H = new HeckeAlgebra(W, P.variable('v').pow(2));
const B = new asymptotic.KazhdanLusztigBasis(H, [1, 1]);
const options: asymptotic.AsymptoticHeckeOptions = { maximumProducts: 36n };
const J = new asymptotic.AsymptoticHeckeAlgebra(new hecke.KazhdanLusztigCells(B), options);
const local: hecke.KazhdanLusztigParabolic = J.cells.parabolic([1, 0]);
assert.deepEqual(local.generators, [1, 0]);
assert.equal(local.cells.wordIndex([0, 0, 1]), local.cells.wordIndex([1]));
assert.equal(J.wordIndex([0, 0, 1]), J.cells.wordIndex([1]));
const holeFrame = Array<number>(2);
holeFrame[0] = 0;
assert.throws(() => J.cells.parabolic(holeFrame), RangeError);
const x: asymptotic.AsymptoticHeckeElement = J.basis([0]);
const terms: readonly asymptotic.AsymptoticTerm[] = J.structureConstants([0], [0, 1]);
assert.equal(terms.length, 1);
assert.equal(terms[0].coefficient, 1n);
assert(J.one.mul(x).equals(x));
assert(x.mul(x).equals(x));
const block: asymptotic.AsymptoticHeckeCell = J.cell([0]);
assert.equal(block.a, 1);
assert.equal(block.words.length, 4);
const X: asymptotic.HeckeCharacterAsymptotics = await asymptotic.heckeCharacterAsymptotics(B);
assert.deepEqual([X.row(1).a, X.row(1).A], [1, 2]);
const V: asymptotic.LusztigVirtualCharacter = await X.lusztigaw([0]);
assert.deepEqual(
  [...V.entries()].map((r) => r.coefficient),
  [0n, 1n, 0n],
);
const v = P.variable('v');
const B2 = new asymptotic.KazhdanLusztigBasis(
  new HeckeAlgebra(new Coxeter('B', 2), [
    [v.pow(4), -1],
    [v.pow(2), -1],
  ]),
  [2, 1],
);
const signed = new asymptotic.AsymptoticHeckeAlgebra(new hecke.KazhdanLusztigCells(B2));
assert.equal(signed.one.coefficient([0, 1, 0]), -1n);
assert.equal(
  signed
    .basis([0, 1, 0])
    .mul(signed.basis([0, 1, 0]))
    .coefficient([0, 1, 0]),
  -1n,
);
const unequal = await asymptotic.heckeCharacterAsymptotics(B2);
assert.deepEqual([unequal.row(4).a, unequal.row(4).A], [3, 5]);
assert.equal((await unequal.lusztigaw([0])).coefficient(1), 1n);
const G2 = new asymptotic.KazhdanLusztigBasis(
  new HeckeAlgebra(new Coxeter('G', 2), [
    [v.pow(2), -1],
    [v.pow(4), -1],
  ]),
  [1, 2],
);
const native = await asymptotic.heckeCharacterAsymptotics(G2);
const ca = await native.lusztigaw([1, 0, 1]);
assert.deepEqual([ca.coefficient(4), ca.coefficient(5)], [-1n, 1n]);
const F4 = new asymptotic.KazhdanLusztigBasis(
  new HeckeAlgebra(
    new Coxeter('F', 4),
    [1, 1, 2, 2].map((d) => [v.pow(2 * d), -1] as const),
  ),
  [1, 1, 2, 2],
);
const f4 = new asymptotic.AsymptoticHeckeAlgebra(new hecke.KazhdanLusztigCells(F4), {
  maximumProducts: 1,
});
assert.equal(f4.a([2, 1, 2]), 3);
assert.deepEqual(f4.structureConstants([2, 1, 2], [2, 1, 2]), [
  { word: [2, 1, 2], coefficient: -1n },
]);
assert.deepEqual(f4.structureConstants([1], [2]), []);
assert.equal(f4.cells.leftCells.length, 92);
assert.equal(f4.cells.twoSidedCells.length, 15);
assert.equal(f4.one.terms.length, 92);
assert.equal(f4.one.terms.filter((t) => t.coefficient < 0n).length, 13);
assert.equal(f4.cell([2, 1, 2]).index, f4.cells.cellIndex('two-sided', [2, 1, 2]));
const fx = await asymptotic.heckeCharacterAsymptotics(F4);
assert.deepEqual([fx.row(1).a, fx.row(1).leadingSchurCoefficient.toString()], [15, '2']);
const phi: asymptotic.LusztigHomomorphism = asymptotic.lusztigHomomorphism(J);
const generator: asymptotic.AsymptoticLaurentElement = phi.generatorImage(0);
const [a, b] = H.parameters[0];
assert(generator.sub(a).mul(generator.sub(b)).isZero);
assert(phi.apply([0, 1]).equals(phi.generatorImage(0).mul(phi.generatorImage(1))));
assert(phi.apply([0, 0]).equals(generator.mul(generator)));
assert(phi.basisImage([0, 0]).equals(phi.one));
const lifted: readonly asymptotic.AsymptoticLaurentTerm[] = phi.one.terms;
assert(new asymptotic.AsymptoticLaurentElement(J, lifted).equals(phi.one));
assert(J.cells.leftCellRepresentation([0], 'sign-dual').column([0], 0).length > 0);
assert.throws(() => asymptotic.lusztigHomomorphism(f4), /maximumElements/);
const full = root.lusztigHomomorphism(f4, { maximumElements: 1152 });
const negativeWord = [2, 1, 2];
assert(full.one.coefficient(negativeWord).equals(-1));
assert(full.generatorImage(1).coefficient(negativeWord).equals(v.pow(2).neg()));
assert(full.generatorImage(2).coefficient(negativeWord).equals(1));
const projected: readonly hecke.KazhdanLusztigCellTerm[] = f4.cells.leftCellPrimeAction(
  [2],
  negativeWord,
);
assert.deepEqual(
  projected.map((t) => t.word),
  [negativeWord],
);
assert(projected[0].coefficient.equals(v.pow(2).add(v.pow(-2))));
const ring = new asymptotic.AsymptoticHeckeAlgebra(f4.cells, { maximumProducts: 4096 });
const large = hecke.lusztigHomomorphism(ring, { maximumElements: 1152 });
const l = large.generatorImage(1),
  r = large.generatorImage(2);
assert(r.sub(v.pow(4)).mul(r.add(1)).isZero);
assert(l.mul(r).mul(l).mul(r).equals(r.mul(l).mul(r).mul(l)));
assert(large.apply([1, 2, 1, 2]).equals(l.mul(r).mul(l).mul(r)));
const wall = await root.asymptoticCharacterTable(f4, { maximumElements: 1152 });
const high = await wall.representation(24);
assert.equal(high.dimension, 16);
assert(high.trace(f4.one).equals(16));
assert(high.trace(full.apply([0, 1, 2, 3])).equals(high.hecke.trace([0, 1, 2, 3])));
assert(high.matrix(f4.one).every((row, i) => row.every((c, j) => c.equals(Number(i === j)))));
const signedRow = await wall.representation(4);
assert.equal(wall.value(4, negativeWord), -1n);
assert(signedRow.trace(negativeWord).equals(-1));
const longest = ring.words[ring.words.length - 1];
assert.deepEqual(
  large.basisImage(longest, 'cprime-dagger').terms.map((t) => t.word),
  [longest],
);
const JT: asymptotic.AsymptoticCharacterTable = await asymptotic.asymptoticCharacterTable(J);
const jr: asymptotic.AsymptoticCharacterRow = JT.row(1);
const character: asymptotic.AsymptoticCharacter = JT.character(1);
const model: asymptotic.AsymptoticRepresentation = await JT.representation(1);
assert.equal(jr.specialization.index, 1n);
assert.equal(character.value([0]), 1n);
assert.equal(model.dimension, 2);
assert(model.trace(J.one).equals(2));
const dense = model.matrix(J.one);
assert(Object.isFrozen(dense) && dense.every((row) => Object.isFrozen(row)));
assert.deepEqual(
  model.column([0], 0).map((t) => [t.row, t.coefficient.toString()]),
  model.matrix([0]).flatMap((r, i) => (r[0].isZero ? [] : [[i, r[0].toString()]])),
);
assert(model.trace(phi.generatorImage(0)).equals(model.hecke.trace([0])));
const signedTable = await asymptotic.asymptoticCharacterTable(signed);
const negative = [...signedTable.rows()].find((r) => signedTable.value(r.index, [0, 1, 0]) === -1n);
assert(negative !== undefined);
assert((await signedTable.representation(negative.index)).trace([0, 1, 0]).equals(-1));
console.log(
  'Installed asymptotic products, a/A vectors, Lusztig images and indexed J modules passed',
);
