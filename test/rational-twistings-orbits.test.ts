import { expect, it } from 'vitest';
import * as api from '../src/rootdata/index.js';
import { Coxeter, type Permutation } from '../src/coxeter/Coxeter.js';
import {
  composePermutation,
  enumerateWeylGroup,
  inversePermutation,
} from '../src/coxeter/WeylEnumeration.js';
import { reflectionWord } from '../src/rootdata/semisimple/geometric/SemisimpleWeyl.js';

function verifyOrbits(parent: api.RootDatumCoset, roots: readonly number[]): Promise<void> {
  return (async () => {
    const catalog = await api.rationalTwistings(parent, roots),
      all = enumerateWeylGroup(parent.W, 192),
      inclusion = catalog.rootInclusion,
      included = new Set(inclusion),
      subgroupGenerators = catalog.simpleRootIndices.map((r) =>
        new Coxeter(parent.W.cartan).wordtoperm(reflectionWord(parent.W, r)),
      ),
      normalizer = all.elements.filter((e) =>
        inclusion.every((r) => included.has(e.permutation[r])),
      ),
      candidates = all.elements.flatMap((e, i) => {
        const p = composePermutation(e.permutation, parent.phi);
        if (inclusion.every((r) => included.has(p[r]))) {
          return [i];
        }
        return [];
      }),
      inversePhi = inversePermutation(parent.phi),
      actions = normalizer.map((n) => ({
        inverse: inversePermutation(n.permutation),
        transported: composePermutation(composePermutation(parent.phi, n.permutation), inversePhi),
      })),
      position = (p: Permutation): number => {
        const i = all.positions.get(p.join(','));
        if (i === undefined) {
          throw new Error('Independent semidirect orbit left W');
        }
        return i;
      },
      unseen = new Set(candidates),
      classes = new Set<bigint>();
    // Independent equivalence on raw wF: connected H-left multiplication and
    // conjugation by every element of N. No positive-base projection or quotient
    // construction is used in this orbit computation.
    while (unseen.size !== 0) {
      const start = unseen.values().next().value;
      if (start === undefined) {
        throw new Error('Missing independent orbit start');
      }
      const orbit = [start];
      unseen.delete(start);
      for (const i of orbit) {
        const p = all.elements[i].permutation,
          next = [
            ...subgroupGenerators.map((h) => position(composePermutation(h, p))),
            ...actions.map((a) =>
              position(composePermutation(composePermutation(a.inverse, p), a.transported)),
            ),
          ];
        for (const j of next) {
          if (unseen.delete(j)) {
            orbit.push(j);
          }
        }
      }
      const indices = new Set(orbit.map((i) => catalog.classOf(all.elements[i].word)));
      expect(indices.size).toBe(1);
      const index = [...indices][0];
      expect(classes.has(index)).toBe(false);
      classes.add(index);
      expect(BigInt(orbit.length)).toBe(catalog.subgroupOrder * catalog.entry(index).classSize);
    }
    expect(BigInt(classes.size)).toBe(catalog.size);
    expect(normalizer.length).toBe(Number(catalog.normalizerOrder));
  })();
}
it('matches independent raw H-left/N-conjugacy orbits in split, unitary and triality cases', async () => {
  for (const [parent, roots] of [
    [api.spets(api.rootdatum('gl', 4)), [0]],
    [api.rootdatum('u', 4), [0, 1]],
    [api.spets(api.coxgroup('B', 2)), [1, 3]],
    [api.rootdatum('3D4'), [2]],
    [api.rootdatum('3D4'), [0, 1, 2]],
  ] as const) {
    await verifyOrbits(parent, roots);
  }
});
it('factors component transports even when Frobenius cycles the ambient components', async () => {
  const A = new Coxeter('A', 2),
    W = A.datum.product(A.datum),
    parent = api.spets(W, [2, 3, 1, 0]),
    T = await api.rationalTwistings(parent, [0, 3]);
  expect(T.isParabolic).toBe(true);
  expect(T.size).toBe(1n);
  expect(T.transporter?.length).toBeGreaterThan(0);
  await verifyOrbits(parent, [0, 3]);
});
it('does not collapse the centralizer kernel invisible on the subsystem base', async () => {
  const T = await api.rationalTwistings(api.rootdatum('gl', 5), [0]);
  expect(T.quotientOrder).toBe(6n);
  expect(T.size).toBe(3n);
  expect([...T.forms()].map((f) => f.phi)).toEqual([
    [0, 1],
    [0, 1],
    [0, 1],
  ]);
  expect([...T.entries()].map((e) => e.order)).toEqual([1n, 2n, 3n]);
});

it('reuses the two parabolic objects of a moved A7 factor beside a nonparabolic G2 subsystem', async () => {
  const W = api.coxgroup('A', 7).product(api.coxgroup('G', 2)),
    parent = api.spets(W, [6, 5, 4, 3, 2, 1, 0, 7, 8]),
    roots = [0, 1, 3, 4, 5, 6, 7, W.generators[8][7]],
    T = await api.rationalTwistings(parent, roots, { maximumObjects: 2 });
  // Exchange blocks of sizes 3 and 5 in S8. Their distinct sizes leave no
  // relative permutations. The long A2 in G2 has a quotient of order two.
  const exchange = [2, 3, 4, 5, 6, 1, 2, 3, 4, 5, 0, 1, 2, 3, 4];
  expect(T.isParabolic).toBe(false);
  expect(T.quotientOrder).toBe(2n);
  expect(T.size).toBe(2n);
  expect(T.classOf(exchange)).toBe(0n);
  expect(T.classOf([...exchange, 8])).toBe(1n);
  expect(T.computation.parabolicObjects).toBe(2);
  expect(T.computation.subsystemObjects).toBe(1);
  const supplied = await api.rationalTwistings(parent, roots, { transporter: exchange });
  expect(T.toArray().map((c) => c.word)).toEqual(supplied.toArray().map((c) => c.word));
  expect(T.toArray().map((c) => c.order)).toEqual([2n, 2n]);
});

it('does not repeat the normalizer orbit to locate a transporter', async () => {
  const G = api.rootdatum('u', 5),
    T = await api.rationalTwistings(G, [0]);
  // A1 has four standard positions in A4. Transport to the opposite end
  // uses the paths already found during the normalizer computation.
  expect(T.computation.parabolicObjects).toBe(4);
  expect(T.computation.subsystemObjects).toBe(0);
  expect(T.size).toBe(3n);
});

it('rejects a cycle interchanging a full component and a proper full-rank subsystem', async () => {
  const G = api.coxgroup('G', 2),
    W = G.product(G),
    parent = api.spets(W, [2, 3, 0, 1]);
  const T = await api.rationalTwistings(parent, [0, 1, 2, W.generators[3][2]]);
  expect(T.isParabolic).toBe(false);
  expect(T.transporter).toBeUndefined();
  expect(T.size).toBe(0n);
  expect(T.quotientOrder).toBe(2n);
});
