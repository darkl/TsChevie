import assert from 'node:assert/strict';
import * as root from 'tschevie';
import * as data from 'tschevie/rootdata';

assert.equal(root.rationalTwistings, data.rationalTwistings);
assert.equal(root.twistings, data.twistings);
assert.equal(root.diagramTwistings, data.diagramTwistings);
const D = data.coxgroup('D', 4),
  SO = root.rootdatum('so', 8),
  settings: root.DiagramTwistingOptions = { maximumObjects: 6 },
  axis: data.DiagramTwistings = root.diagramTwistings(D, settings),
  triality: data.DiagramTwisting = axis.entry(3n),
  list: readonly data.RootDatumCoset[] = root.twistings(D),
  embedded: readonly root.RootDatumSubcoset[] = data.twistings(SO, [2]);
assert.equal(embedded[0].parent.W, SO);
assert.deepEqual(
  list.map((f) => f.order),
  [1, 2, 2, 3, 2, 3],
);
assert.deepEqual(
  data.twistings(SO).map((f) => f.order),
  [1, 2],
);
assert.equal(triality.label, '(0,1,3)');
assert.equal(axis.indexOf(triality.coset.power(-1)), 5n);
assert.equal(axis.indexOf(list[4].F), 4n);
assert.equal(axis.permutationIndex([3, 0, 2, 1]), 5n);
assert.throws(() => data.diagramTwistings(SO).permutationIndex(triality.permutation), RangeError);
const C = await root.weylCosetCharacters(triality.coset);
assert.equal(C.extension(10).trace([]), 1n);
assert.equal(C.extension(10).preferredLabels[0].family, '3D4');
const coupled = root.intermediateGroup(D.product(D), [0, 4], [1, 5]);
assert.equal(data.diagramTwistings(coupled).size, 12n);
console.log(
  'Installed diagram actions, triality character, coupled lattices and both overloads passed',
);
const options: data.RationalTwistingsOptions = { maximumQuotientElements: 2n },
  T: data.RationalTwistings = await data.rationalTwistings(
    data.rootdatum('gl', 4),
    [0, 2],
    options,
  ),
  entry: data.RationalTwisting = T.entry(1),
  parameter: data.RationalTwistingParameter = entry.parameter;
assert.equal(T.size, 2n);
assert.equal(T.quotientOrder, 2n);
assert.equal(T.isParabolic, true);
assert.equal(T.classIndex(parameter), 1n);
assert.equal(T.classOf([0, ...entry.word]), 1n);
assert.deepEqual(entry.subcoset.simpleRootIndices, [0, 2]);
assert.equal(entry.subcoset.parent, T.parent);
assert.deepEqual(entry.subcoset.phi.slice(0, 2), [1, 0]);
assert.equal(entry.order, 2n);
assert.equal(entry.subcoset.orderBigInt, 2n);
assert.equal(entry.classSize * entry.centralizer, T.quotientOrder);
assert.deepEqual(
  [...T.forms()].map((f) => f.order),
  [1, 2],
);
const U = await root.rationalTwistings(data.rootdatum('u', 4), [0, 1]);
assert.equal(U.size, 1n);
assert(U.entry(0).word.length > 0);
assert.equal((await data.rationalTwistings(data.rootdatum('3D4'), [0, 1, 2])).size, 0n);
const native = await data.rationalTwistings(data.rootdatum('u', 4), []);
assert.equal(native.convention, 'ambient-native-coset');
assert.equal(native.size, 5n);
assert.equal(
  [...native.entries()].reduce((n, c) => n + c.classSize, 0n),
  24n,
);
assert.equal(native.classIndex(native.entry(0).parameter), 0n);
const A = data.coxgroup('A', 1),
  pair = await data.rationalTwistings(A.product(A), [0]);
assert.deepEqual(
  pair.toArray().map((c) => c.word),
  [[], [1]],
);
assert.deepEqual(
  pair.toArray().map((c) => pair.classIndex(c.parameter)),
  [0n, 1n],
);
assert(pair.toArray().every((c) => Object.isFrozen(c.parameter) && Object.isFrozen(c.word)));
const mixed = data.coxgroup('A', 7).product(data.coxgroup('G', 2)),
  moved = await data.rationalTwistings(
    data.spets(mixed, [6, 5, 4, 3, 2, 1, 0, 7, 8]),
    [0, 1, 3, 4, 5, 6, 7, mixed.generators[8][7]],
    { maximumObjects: 2 },
  );
assert.equal(moved.size, 2n);
assert.equal(moved.computation.subsystemObjects, 1);
const origin: data.RootDatumCosetOrigin = { kind: 'power', parent: U.parent, exponent: -1n },
  inverse = new data.RootDatumCoset(U.parent.W, U.parent.power(-1n).F, origin);
assert.equal(inverse.orderBigInt, 2n);
await assert.rejects(
  data.rationalTwistings(data.rootdatum('gl', 5), [0], { maximumQuotientElements: 5 }),
  /maximumQuotientElements/,
);
console.log(
  'Installed rational twisting axes, actual embedded representatives, native torus labels and exact-order contracts passed',
);
