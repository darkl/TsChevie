import { describe, expect, it } from 'vitest';
import * as api from '../src/index.js';
import {
  twistingsFixture,
  verifyTwistingsCase,
  verifyTwistingsInventory,
} from './fixtures/verify-twistings.ts';

describe('rational forms of embedded reflection subgroups', () => {
  for (const c of twistingsFixture().cases) {
    it(`matches every exact native ${c.name} quotient class and full matrix`, () => {
      verifyTwistingsCase(api, c);
    });
  }

  it('pins the independent quotient-class inventory', () => {
    verifyTwistingsInventory(twistingsFixture());
  });

  it('classifies split and triality root normalizers by different conjugacy relations', () => {
    const split = api.twistings(api.coxgroup('D', 4), [2]);
    const triality = api.twistings(api.rootdatum('3D4'), [2]);
    expect(split).toHaveLength(8);
    expect(triality).toHaveLength(2);
  });

  it('transports a conjugate Levi type even when Frobenius does not fix its embedding', () => {
    const G = api.rootdatum('u', 4);
    expect(() => api.subspets(G, [0, 1])).toThrow(/normalize.*subsystem/i);
    const forms = api.twistings(G, [0, 1]);
    expect(forms).toHaveLength(1);
    expect(forms[0].twistWord.length).toBeGreaterThan(0);
    expect(forms[0].W.simpleroots).toEqual(G.W.simpleroots.slice(0, 2));
    expect(forms[0].parent).toBe(G);
  });

  it('returns no forms for a Levi type moved to a different Weyl-conjugacy class', () => {
    expect(api.twistings(api.rootdatum('3D4'), [0, 1, 2])).toEqual([]);
  });

  it('distinguishes short and long embeddings with the same abstract A1 type', () => {
    const W = api.coxgroup('B', 2);
    const short = api.twistings(W, [0]);
    const long = api.twistings(W, [1]);
    expect(short).toHaveLength(2);
    expect(long).toHaveLength(2);
    expect(short[0].W.cartan).toEqual(long[0].W.cartan);
    expect(short[0].W.simpleroots).not.toEqual(long[0].W.simpleroots);
    expect(short.every((f) => f.simpleRootIndices[0] === 0)).toBe(true);
    expect(long.every((f) => f.simpleRootIndices[0] === 1)).toBe(true);
  });

  it('retains central actions invisible on subsystem roots', () => {
    const W = api.rootdatum('gl', 4);
    const forms = api.twistings(W, [0]);
    expect(forms).toHaveLength(2);
    expect(forms[0].phi).toEqual(forms[1].phi);
    expect(forms[0].F).not.toEqual(forms[1].F);
    expect(forms.map((f) => f.order)).toEqual([1, 2]);
    expect(forms.every((f) => f.W.rank === W.rank)).toBe(true);
  });

  it('retains a pure torus Frobenius and a central inversion on a full semisimple subgroup', () => {
    const T = api.spets(api.torus(2), [
      [0, -1],
      [1, -1],
    ]);
    const tori = api.twistings(T, []);
    expect(tori).toHaveLength(1);
    expect(tori[0].F).toEqual(T.F);
    expect(tori[0].order).toBe(3);
    const W = api.rootdatum('sl', 2).product(api.torus(1));
    const WF = api.spets(W, [
      [1, 0],
      [0, -1],
    ]);
    const forms = api.twistings(WF, [0]);
    expect(forms).toHaveLength(1);
    expect(forms[0].F).toEqual(WF.F);
    expect(forms[0].actCharacter([0, 1])).toEqual([0, -1]);
  });

  it('accepts an actual embedded paired datum and preserves its simple-root order', () => {
    const W = api.rootdatum('sl', 4);
    const R = api.subspets(W, [2, 0]).W;
    const forms = api.twistings(W, R);
    const direct = api.twistings(W, [2, 0]);
    expect(forms.map((f) => f.F)).toEqual(direct.map((f) => f.F));
    expect(forms.every((f) => f.simpleRootIndices.join(',') === '2,0')).toBe(true);
    expect(forms.every((f) => f.W.rank === W.rank)).toBe(true);
  });

  it('checks the full paired embedding rather than just its Cartan type', () => {
    const W = new api.RootDatum([[1, 0]], [[2, 0]], { rank: 2 });
    const incompatible = new api.RootDatum([[1, 0]], [[2, 1]], { rank: 2 });
    expect(() => api.twistings(W, incompatible)).toThrow(/embedded|coroot|paired/i);
    expect(() => api.twistings(W, api.rootdatum('sl', 2))).toThrow(/rank|lattice|embedded/i);
  });

  it('enforces a configurable ambient enumeration budget before group enumeration', () => {
    const W = api.rootdatum('gl', 4);
    expect(api.twistings(W, [], { maximumElements: 24 })).toHaveLength(5);
    for (const limit of [0, -1, 1.5, Number.NaN, 23]) {
      expect(() => api.twistings(W, [], { maximumElements: limit })).toThrow(/enumeration limit/i);
    }
    expect(() => api.twistings(api.coxgroup('B', 8), [])).toThrow(/enumeration limit/i);
  });

  it('validates arbitrary root generators and snapshots frozen results', () => {
    const W = api.rootdatum('gl', 3);
    for (const i of [-1, 2 * W.N, 0.5, Number.NaN]) {
      expect(() => api.twistings(W, [i])).toThrow(RangeError);
    }
    const roots = [0];
    const forms = api.twistings(W, roots);
    roots[0] = 1;
    expect(Object.isFrozen(forms)).toBe(true);
    expect(forms.every(Object.isFrozen)).toBe(true);
    expect(forms.every((f) => f.generatingRoots[0] === 0)).toBe(true);
    expect(api.twistings(W, [W.N, W.N])[0].simpleRootIndices).toEqual([0]);
  });
});
