import assert from 'node:assert/strict';
import * as root from 'tschevie';
import {
  CyclotomicNumber as C,
  ordinaryCharacterTable,
  ordinaryClassFusion,
  ordinaryCyclicRestriction,
  ordinarySchurFunctor,
  ordinarySymmetricPower,
  ordinaryExteriorPower,
  ordinarySchurEntry,
  type OrdinaryCyclicRestriction,
  possibleOrdinaryClassFusions,
  possibleOrdinaryPowerMaps,
  type OrdinaryPowerSearchResult,
  type OrdinaryFusionSearchResult,
  type OrdinaryCharacterTable,
  type OrdinaryClassFusion,
  type OrdinaryClassFunction,
} from 'tschevie/characters';

assert.equal(root.ordinaryCharacterTable, ordinaryCharacterTable);
assert.equal(root.ordinaryClassFusion, ordinaryClassFusion);
assert.equal(root.ordinaryCyclicRestriction, ordinaryCyclicRestriction);
assert.equal(root.ordinarySchurFunctor, ordinarySchurFunctor);
assert.equal(root.ordinarySymmetricPower, ordinarySymmetricPower);
assert.equal(root.ordinaryExteriorPower, ordinaryExteriorPower);
assert.equal(root.ordinarySchurEntry, ordinarySchurEntry);
assert.equal(root.CyclotomicNumber, C);
assert.equal(root.possibleOrdinaryClassFusions, possibleOrdinaryClassFusions);
assert.equal(root.possibleOrdinaryPowerMaps, possibleOrdinaryPowerMaps);

// Embed C3 = <g²> in C6 = <g>. Restricting character k reduces k modulo three.
const z = C.rootOfUnity(3);
const H: OrdinaryCharacterTable = root.ordinaryCharacterTable({
  order: 3n,
  columns: [
    { label: 'g4', order: 3, classSize: 1 },
    { label: 'g0', order: 1, classSize: 1 },
    { label: 'g2', order: 3, classSize: 1 },
  ],
  rows: [
    { label: 'lambda', values: [z.conjugate(), 1, z] },
    { label: 'one', values: [1, 1, 1] },
    { label: 'dual', values: [z, 1, z.conjugate()] },
  ],
});
const orders = [1, 6, 3, 2, 3, 6];
const G = ordinaryCharacterTable({
  order: 6,
  columns: orders.map((order, j) => ({ label: 'g' + j, order, centralizer: 6 })),
  rows: orders.map((_, k) => ({
    label: 'x' + k,
    values: orders.map((_, j) => C.rootOfUnity(6, j * k)),
  })),
  powerMaps: [{ exponent: 2, images: [0, 2, 4, 0, 2, 4] }],
});
const F: OrdinaryClassFusion = ordinaryClassFusion(H, G, ['g4', 'g0', 'g2']);
const f: OrdinaryClassFunction = F.induce(H.character('lambda'));
assert.equal(H.identity, 1n);
// Even when every row is withheld, inversion cannot fix the two
// nonidentity elements of an abelian group of order three.
assert.throws(
  () =>
    ordinaryCharacterTable({
      order: H.order,
      columns: [...H.columns()],
      rows: [],
      powerMaps: [{ exponent: -1, images: [0, 1, 2] }],
    }),
  /power orbit/,
);
assert.equal(G.power('g5', 2), 4n);
const cubes: OrdinaryPowerSearchResult = possibleOrdinaryPowerMaps(G, 3);
assert.equal(cubes.status, 'unique');
assert.deepEqual(cubes.maps, [[0n, 3n, 0n, 3n, 0n, 3n]]);
assert.equal(cubes.entry('g5').forced, 3n);
assert.equal(G.knownPower('g5', 3), undefined);
assert.deepEqual(root.possibleOrdinaryPowerMaps(G, 2n).maps, [G.powerMap(2)]);
assert.equal(possibleOrdinaryPowerMaps(G, 3, { maxNodes: 0 }).status, 'incomplete');
assert.throws(() => possibleOrdinaryPowerMaps(G, 4), RangeError);
console.log('Installed C6 prime power maps, immutable table and interrupted search passed');
assert.equal(F.inductionCoefficient('lambda', 'x4'), 1n);
assert.deepEqual(
  f.decompose().map((c) => c.label),
  ['x1', 'x4'],
);
assert(f.value('g2').equals(z.mul(2)));
assert(f.value('g1').isZero);
// The two extensions of lambda to C6 have exponents 1 and 4.
const restriction: OrdinaryCyclicRestriction = ordinaryCyclicRestriction(G, f, 'g1');
assert.equal(restriction.complete, true);
assert.deepEqual(restriction.multiplicities(), [0n, 1n, 0n, 0n, 1n, 0n]);
assert(restriction.value(2).equals(z.mul(2)));
assert.equal(restriction.knownClass(4), 4n);
assert(restriction.values()[5].equals(2));
assert.equal(root.ordinaryCyclicRestriction(H, 'lambda', 'g4').multiplicity(-1), 1n);
assert.throws(() => ordinaryCyclicRestriction(G, f, 'g1', { maxOrder: 5 }), RangeError);
console.log('Installed cyclic traces and multiplicities of an induced character passed');
// f = x1 + x4. Tensoring by its determinant x5 gives S_(2,1)(f).
assert.deepEqual(
  root
    .ordinarySchurFunctor(G, f, [2n, 1])
    .decompose()
    .map((x) => x.label),
  ['x0', 'x3'],
);
assert.deepEqual(
  ordinaryExteriorPower(G, f, 2)
    .decompose()
    .map((x) => x.label),
  ['x5'],
);
assert.deepEqual(
  ordinarySymmetricPower(G, f, 2n)
    .decompose()
    .map((x) => [x.label, x.multiplicity]),
  [
    ['x2', 2n],
    ['x5', 1n],
  ],
);
assert(ordinarySchurEntry(G, f, [2, 1], 'g2').value?.equals(2));
assert.throws(() => ordinarySchurFunctor(G, f, [1, 2]), RangeError);
console.log('Installed Schur, symmetric and exterior characters in native C6 order passed');
assert(F.restrict(G.character('x2')).scalarProduct(H.character('dual')).equals(1));
assert.throws(() => ordinaryClassFusion(H, G, [2, 0, 2]), RangeError);
const candidates: OrdinaryFusionSearchResult = possibleOrdinaryClassFusions(H, G);
assert.equal(candidates.complete, true);
assert.deepEqual(
  candidates.fusions.map((m) => m.images),
  [
    [2n, 0n, 4n],
    [4n, 0n, 2n],
  ],
);
const one = root.possibleOrdinaryClassFusions(H, G, { partial: [undefined, 0, 'g2'] });
assert.deepEqual(
  one.fusions.map((m) => m.images),
  [F.images],
);
assert.equal(one.fusions[0].inductionCoefficient('lambda', 'x4'), 1n);
const limited = possibleOrdinaryClassFusions(H, G, { maxResults: 1n });
assert.equal(limited.complete, false);
assert.equal(limited.limit, 'maxResults');
console.log('Installed bounded class-fusion search and partial constraints passed');
console.log('Installed complex C3 to C6 restriction, induction and ordered coefficients passed');
