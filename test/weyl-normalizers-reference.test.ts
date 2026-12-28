import { expect, it } from 'vitest';
import { Coxeter } from '../src/coxeter/Coxeter.js';
import { RootDatum } from '../src/rootdata/RootDatum.js';
import { weylSubgroupNormalizer } from '../src/hecke/weyl/index.js';
import { enumerateWeylGroup } from '../src/coxeter/WeylEnumeration.js';
import { rootSubsystem } from '../src/rootdata/RootSubsystem.js';
import { twistingsFixture, verifyTwistingsInventory } from './fixtures/verify-twistings.ts';

const fixture = twistingsFixture();
verifyTwistingsInventory(fixture);
for (const c of fixture.cases) {
  it(c.name + ': exact pinned normalizer orders and split preferred actions', async () => {
    const datum = new RootDatum(c.ambientSimpleRoots, c.ambientSimpleCoroots, { rank: c.rank }),
      W = new Coxeter(datum.cartan),
      N = await weylSubgroupNormalizer(W, c.generatingRoots);
    expect(W.datum.rootdec).toEqual(datum.rootdec);
    expect(N.simpleRootImages).toEqual(c.simpleRootIndices);
    expect(N.subgroup.orderBigInt).toBe(BigInt(c.subgroupOrder));
    expect(N.order).toBe(BigInt(c.normalizerOrder));
    expect(N.quotientOrder).toBe(BigInt(c.quotientOrder));
    if (c.ambientF.every((row, i) => row.every((x, j) => x === Number(i === j)))) {
      for (const form of c.forms) {
        const p = N.project(form.twistWord);
        expect(p.simplePermutation).toEqual(form.phi.slice(0, c.simpleRootIndices.length));
      }
    }
    for (const g of N.complementGenerators) {
      expect(N.contains(g.word)).toBe(true);
      expect(N.decompose(g.word).subgroupWord).toEqual([]);
    }
  });
}
it('matches independent full root-set stabilizers and complement generation in F4', async () => {
  const c = fixture.cases.find((c) => c.name === 'F4-D4');
  if (c === undefined) {
    throw new Error('Missing F4 fixture');
  }
  const W = new Coxeter('F', 4),
    N = await weylSubgroupNormalizer(W, c.generatingRoots),
    R = rootSubsystem(W.datum, c.generatingRoots),
    roots = new Set(R.rootInclusion),
    base = new Set(R.simpleRootIndices),
    all = enumerateWeylGroup(W.datum).elements,
    normalizer = all.filter((g) => R.rootInclusion.every((r) => roots.has(g.permutation[r]))),
    complement = all.filter((g) => R.simpleRootIndices.every((r) => base.has(g.permutation[r])));
  expect(normalizer).toHaveLength(Number(N.order));
  expect(complement).toHaveLength(Number(N.quotientOrder));
  const generated = new Map<string, readonly number[]>([[W.wordtoperm([]).join(','), []]]);
  for (const word of generated.values()) {
    for (const g of N.complementGenerators) {
      const product = [...word, ...g.word];
      generated.set(W.wordtoperm(product).join(','), product);
    }
  }
  expect(generated.size).toBe(6);
  expect([...generated.keys()].sort()).toEqual(
    complement.map((g) => g.permutation.join(',')).sort(),
  );
});
it('computes an E8 D8 normalizer through only 135 conjugate subsystems', async () => {
  const W = new Coxeter('E', 8);
  let roots: readonly number[] | undefined;
  for (const s of W.rank) {
    const selection = [W.N - 1, ...W.rank.filter((t) => t !== s)],
      R = rootSubsystem(W.datum, selection);
    if (R.W.components.length === 1 && R.W.components[0].type === 'D') {
      roots = selection;
      break;
    }
  }
  expect(roots).toBeDefined();
  if (roots === undefined) {
    throw new Error('The affine E8 diagram did not give D8');
  }
  const N = await weylSubgroupNormalizer(W, roots);
  expect(N.subgroup.orderBigInt).toBe(5160960n);
  expect(N.order).toBe(5160960n);
  expect(N.quotientOrder).toBe(1n);
  expect(N.isParabolic).toBe(false);
  expect(N.computation.subsystemObjects).toBe(135);
}, 30000);
