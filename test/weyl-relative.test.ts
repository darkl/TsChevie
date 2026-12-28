import { expect, it } from 'vitest';
import { Coxeter } from '../src/coxeter/Coxeter.js';
import { enumerateWeylGroup } from '../src/coxeter/WeylEnumeration.js';
import { RootDatum, rootdatum, spets, rationalTwistings } from '../src/rootdata/index.js';
import * as weyl from '../src/hecke/weyl/index.js';

// Chevie.jl Eigenspaces.jl relative_group(W,2:5), test/runtests.jl:258.
it('gives the source E8/D4 relative F4 in its original reversed frame', async () => {
  const W = new Coxeter('E', 8),
    J = [1, 2, 3, 4],
    R = await weyl.weylRelativeGroup(W, J);
  expect(R.relativeIndices).toEqual([0, 5, 6, 7]);
  expect(R.group.cartantype).toEqual([['F', [3, 2, 1, 0]]]);
  expect(R.group.orderBigInt).toBe(1152n);
  expect(R.fromParent(R.toParent([2, 1, 0, 3]))).toEqual(
    R.group.permtoword(R.group.wordtoperm([2, 1, 0, 3])),
  );
  expect(R.project([2, ...R.toParent([0, 1])])).toEqual([0, 1]);
  expect(() => R.fromParent([1])).toThrow(/base|complement/);
  expect(() => R.project([0])).toThrow(/normaliz/);
});
it('uses the based Frobenius on the relative simple generators of 2E6/D4', async () => {
  const G = rootdatum('2E6'),
    J = [1, 2, 3, 4],
    R = await weyl.weylRelativeCoset(G, J);
  expect(R.group.cartan).toEqual(new Coxeter('A', 2).cartan);
  expect(R.relativeIndices).toEqual([0, 5]);
  expect(R.coset.phi.slice(0, 2)).toEqual([1, 0]);
  const table = await weyl.weylCosetTable(R.coset),
    catalog = await rationalTwistings(G, J);
  expect(table.size).toBe(3n);
  expect([...table.columns()].map((c) => c.label)).toEqual(['111', '21', '3']);
  for (const c of table.columns()) {
    const form = R.subcoset(c.word),
      index = catalog.classOf(form.twistWord);
    expect(form.parent).toBe(G);
    const fusion = await weyl.weylSubcosetFusion(form);
    expect(fusion.image(fusion.source.classOf([]))).toBe(fusion.target.classOf(form.twistWord));
    expect(catalog.entry(index).centralizer).toBe(c.centralizer);
    expect(table.classOf(R.project(catalog.entry(index).word))).toBe(c.index);
  }
});
it('rejects a nondistinguished parabolic and a moved distinguished subset', async () => {
  await expect(weyl.weylRelativeGroup(new Coxeter('A', 3), [0])).rejects.toThrow(/distinguished/);
  const W = new Coxeter('D', 4);
  await expect(weyl.weylRelativeCoset(spets(W.datum, [1, 3, 2, 0]), [0, 1, 2])).rejects.toThrow(
    /stable/,
  );
});

it.each([
  ['A', 5, [4, 2, 0]],
  ['B', 3, [0]],
  ['C', 3, [0]],
  ['D', 4, [1, 0]],
  ['F', 4, [0, 1]],
  ['G', 2, [1]],
] as const)(
  'identifies the complete based normalizer by independent %s%i root permutations',
  async (family, rank, J) => {
    const W = new Coxeter(family, rank),
      R = await weyl.weylRelativeGroup(W, J),
      base = new Set<number>(J),
      based = enumerateWeylGroup(W.datum, 1152).elements.filter((e) =>
        J.every((j) => base.has(e.permutation[j])),
      ),
      images = new Set<string>();
    expect(BigInt(based.length)).toBe(R.group.orderBigInt);
    for (const { word, permutation } of based) {
      const x = R.fromParent(word);
      images.add(x.join(','));
      expect(R.toParent(x)).toEqual(word);
      expect(R.project([...J, ...word, ...J.slice(1)])).toEqual(x);
      // Check the full right generator action, including the direction of the lift.
      for (const [i, image] of R.generatorImages.entries()) {
        const p = W.wordtoperm(image);
        expect(W.wordtoperm(R.toParent([...x, i]))).toEqual(permutation.map((r) => p[r]));
        expect(R.fromParent([...word, ...image])).toEqual(
          R.group.permtoword(R.group.wordtoperm([...x, i])),
        );
      }
    }
    expect(images.size).toBe(based.length);
  },
);

it('lifts the unitary eight-cycle on eight planes above the twisting enumeration limit', async () => {
  const G = rootdatum('u', 16),
    J = Array.from({ length: 8 }, (_, i) => 2 * i),
    R = await weyl.weylRelativeCoset(G, J),
    T = await weyl.weylCosetTable(R.coset);
  expect(R.relativeIndices).toEqual([1, 3, 5, 7, 9, 11, 13]);
  expect(R.group.orderBigInt).toBe(40320n);
  expect(R.coset.phi.slice(0, 7)).toEqual([6, 5, 4, 3, 2, 1, 0]);
  const k = T.classIndex({ family: '2A', parameter: { family: 'A', partition: [8] } }),
    c = T.column(k),
    H = R.subcoset(c.word);
  expect(c.centralizer).toBe(8n);
  expect(T.classOf(R.project([0, ...H.twistWord, 6]))).toBe(k);
  const perm = H.phi.slice(0, 8);
  let i = 0;
  const cycle = new Set<number>();
  while (!cycle.has(i)) {
    cycle.add(i);
    i = perm[i];
  }
  expect(cycle.size).toBe(8);
  // Each block permutation is increasing within blocks. The unitary reversal
  // switches the two coordinates on each step, giving two cycles of length 8.
  const fusion = await weyl.weylSubcosetFusion(H),
    target = fusion.target.column(fusion.image(fusion.source.classOf([])));
  expect(target.parameter).toEqual({ family: '2A', parameter: { family: 'A', partition: [8, 8] } });
});

it('transports a component cycle with nontrivial return in an interleaved frame', async () => {
  const A = new Coxeter('A', 5),
    nodes = Array.from({ length: 10 }, (_, i) => i),
    W = new Coxeter(
      nodes.map((i) =>
        nodes.map((j) => (i % 2 === j % 2 ? A.cartan[Math.floor(i / 2)][Math.floor(j / 2)] : 0)),
      ),
    ),
    G = spets(
      W.datum,
      nodes.map((i) => (i % 2 === 0 ? i + 1 : 9 - i)),
    ),
    J = [9, 8, 5, 4, 1, 0],
    pending = weyl.weylRelativeCoset(G, J);
  J.length = 0;
  const R = await pending;
  expect(R.relativeIndices).toEqual([2, 6, 3, 7]);
  expect(R.coset.phi.slice(0, 4)).toEqual([2, 3, 1, 0]);
  expect(R.coset.order).toBe(4);
  const T = await weyl.weylCosetTable(R.coset);
  expect(T.size).toBe(3n);
  for (const c of T.columns()) {
    const form = R.subcoset(c.word);
    expect(form.simpleRootIndices).toEqual([9, 8, 5, 4, 1, 0]);
    expect(T.classOf(R.fromParent(form.twistWord))).toBe(c.index);
  }
});

it('retains triality and central action only on the spaces where they act', async () => {
  const G = rootdatum('3D4'),
    torus = await weyl.weylRelativeCoset(G, []),
    star = await weyl.weylRelativeCoset(G, [0, 1, 3]),
    full = await weyl.weylRelativeCoset(G, [0, 1, 2, 3]);
  expect(torus.coset.phi).toEqual(G.phi);
  expect((await weyl.weylCosetTable(torus.coset)).size).toBe(7n);
  expect(star.relativeIndices).toEqual([2]);
  expect(star.coset.order).toBe(1);
  expect(star.subcoset().order).toBe(3);
  expect(full.group.orderBigInt).toBe(1n);
  expect(full.project([1, 2, 3])).toEqual([]);
  expect(full.subcoset().F).toEqual(G.F);
  const Z = spets(new RootDatum([], [], { rank: 2 }), [
      [0, -1],
      [1, 0],
    ]),
    R = await weyl.weylRelativeCoset(Z, []);
  expect(R.group.rank).toEqual([]);
  expect(R.coset.order).toBe(1);
  expect(R.subcoset().F).toEqual(Z.F);
  expect(R.subcoset().order).toBe(4);
  expect(R.toParent([])).toEqual([]);
  expect(R.fromParent([])).toEqual([]);
});

it('validates distinct standard nodes and both word frames', async () => {
  const W = new Coxeter('A', 3),
    R = await weyl.weylRelativeGroup(W, [2, 0]);
  for (const nodes of [[3], [0, 0], [-1], [0.5], Array<number>(1)]) {
    await expect(weyl.weylRelativeGroup(W, nodes)).rejects.toThrow(RangeError);
  }
  expect(() => R.toParent([1])).toThrow(RangeError);
  expect(() => R.fromParent([3])).toThrow(RangeError);
  expect(() => R.project([3])).toThrow(RangeError);
  expect(Object.isFrozen(R.generatorImages[0])).toBe(true);
});
