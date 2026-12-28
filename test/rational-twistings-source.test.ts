import { expect, it } from 'vitest';
import * as api from '../src/index.js';
import { twistingsFixture, verifyTwistingsInventory } from './fixtures/verify-twistings.ts';
import { verifyEmbeddedSubcoset } from './fixtures/verify-subspets.ts';

const fixture = twistingsFixture();
it('retains pinned native quotient-class provenance', () => {
  verifyTwistingsInventory(fixture);
});
for (const c of fixture.cases) {
  it(`matches every native ${c.name} quotient class and full paired lattice action`, async () => {
    const W = new api.RootDatum(c.ambientSimpleRoots, c.ambientSimpleCoroots, { rank: c.rank }),
      parent = api.spets(W, c.ambientF),
      catalog = await api.rationalTwistings(parent, c.generatingRoots);
    expect(catalog.size).toBe(BigInt(c.forms.length));
    expect(catalog.subgroupOrder).toBe(BigInt(c.subgroupOrder));
    expect(catalog.normalizerOrder).toBe(BigInt(c.normalizerOrder));
    expect(catalog.quotientOrder).toBe(BigInt(c.quotientOrder));
    const seen = new Set<bigint>();
    for (const [i, expected] of c.forms.entries()) {
      const index = catalog.classOf(expected.twistWord),
        entry = catalog.entry(index);
      seen.add(index);
      expect(catalog.classOf(expected.nativeTwistWord)).toBe(index);
      expect(entry.classSize).toBe(BigInt(expected.classSize));
      expect(entry.centralizer).toBe(BigInt(expected.centralizerOrder));
      expect(entry.order).toBe(BigInt(entry.subcoset.order));
      expect(catalog.classIndex(entry.parameter)).toBe(index);
      if (c.generatingRoots.length !== 0) {
        expect(index).toBe(BigInt(i));
        verifyEmbeddedSubcoset(api, entry.subcoset, parent, { ...c, ...expected });
      } else {
        // Native torus axes retain CHEVIE's column order and representative;
        // the fixture additionally records ambient-shortlex representatives.
        expect(entry.parameter.kind).toBe('ambient');
        expect(catalog.classOf(entry.word)).toBe(index);
        expect(entry.subcoset.W.rank).toBe(c.rank);
      }
      const native = api.subspets(parent, c.generatingRoots, expected.nativeTwistWord);
      expect(native.F).toEqual(expected.nativeF);
    }
    expect(seen.size).toBe(c.forms.length);
    const mass = [...catalog.entries()].reduce((n, e) => n + e.classSize, 0n);
    if (c.forms.length !== 0) {
      expect(mass).toBe(catalog.quotientOrder);
    }
  });
}
