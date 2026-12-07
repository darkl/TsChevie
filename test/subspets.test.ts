import { describe, expect, it } from 'vitest';
import * as api from '../src/index.js';
import { identity, multiply } from '../src/algebra/Matrix.js';
import {
  subspetsFixture,
  verifySubspetsCase,
  verifySubspetsFixtures,
} from './fixtures/verify-subspets.ts';

describe('embedded reflection subcosets', () => {
  for (const c of subspetsFixture().cases) {
    it(`matches the complete native ${c.name} matrices and root indices`, () => {
      verifySubspetsCase(api, c);
    });
  }

  it('pins provenance and the public compatibility alias', () => {
    verifySubspetsFixtures(api);
  });

  it('keeps a full nonsplit torus lattice and its order-three ambient action', () => {
    const W = api.rootdatum('gl', 3);
    const T = api.subspets(W, [], [0, 1]);
    expect(T.W.rank).toBe(3);
    expect(T.W.semisimpleRank).toBe(0);
    expect(T.order).toBe(3);
    expect(T.actCharacter([1, 0, 0], 3)).toEqual([1, 0, 0]);
    expect(T.actCocharacter([0, 1, 0], 3)).toEqual([0, 1, 0]);
  });

  it('normalizes the chamber while retaining the original written wF action', () => {
    const W = api.rootdatum('gl', 3);
    const L = api.subspets(W, [0], [0]);
    expect(L.inputF).toEqual(W.reflectionMatrices[0]);
    expect(L.F).toEqual(identity(3));
    expect(L.W.simpleroots).toEqual([W.simpleroots[0]]);
  });

  it('finds the canonical positive base from redundant and negative generating roots', () => {
    const W = api.coxgroup('A', 2);
    for (const roots of [
      [2, 0, 2],
      [W.N + 2, W.N],
    ]) {
      const L = api.subspets(W, roots);
      expect(L.simpleRootIndices).toEqual([0, 1]);
      expect(L.rootInclusion).toEqual([0, 1, 2, 3, 4, 5]);
      expect(L.W.roots).toEqual(W.roots);
    }
  });

  it('retains caller order for a simple generating set and maps nested inclusions locally', () => {
    const W = api.rootdatum('gl', 4);
    const L = api.subspets(W, [2, 0]);
    const R = api.subspets(L, [1]);
    expect(R.parent).toBe(L);
    expect(R.simpleRootIndices).toEqual([1]);
    expect(R.rootInclusion.map((i) => L.rootInclusion[i])).toEqual([0, W.N]);
    expect(R.W.simpleroots).toEqual([W.simpleroots[0]]);
    expect(R.W.rank).toBe(W.rank);
  });

  it('preserves a central inversion even when it is invisible on every root', () => {
    const W = api.rootdatum('sl', 2).product(api.torus(1));
    const F = [
      [1, 0],
      [0, -1],
    ];
    const WF = api.spets(W, F);
    const L = api.subspets(WF, [0]);
    expect(L.F).toEqual(F);
    expect(L.order).toBe(2);
    expect(L.actCharacter([0, 1])).toEqual([0, -1]);
    expect(api.subspets(api.spets(api.torus(2), F), []).F).toEqual(F);
  });

  it('snapshots and freezes the input word, root indices, matrices and inclusion maps', () => {
    const roots = [0],
      word = [0];
    const L = api.subspets(api.rootdatum('gl', 3), roots, word);
    roots[0] = 1;
    word[0] = 1;
    expect(L.generatingRoots).toEqual([0]);
    expect(L.twistWord).toEqual([0]);
    expect(Object.isFrozen(L)).toBe(true);
    for (const v of [L.generatingRoots, L.twistWord, L.simpleRootIndices, L.rootInclusion]) {
      expect(Object.isFrozen(v)).toBe(true);
    }
    expect(Object.isFrozen(L.inputF)).toBe(true);
    expect(L.inputF.every(Object.isFrozen)).toBe(true);
  });

  it('rejects words whose wF action does not normalize the selected subsystem', () => {
    const W = api.rootdatum('gl', 3);
    expect(() => api.subspets(W, [0], [1])).toThrow(/normalize.*subsystem/i);
    const U = api.rootdatum('u', 4);
    expect(() => api.subspets(U, [0])).toThrow(/normalize.*subsystem/i);
  });

  it('validates root indices and ambient simple-reflection words', () => {
    const W = api.rootdatum('gl', 3);
    for (const i of [-1, 2 * W.N, 0.5, Number.NaN]) {
      expect(() => api.subspets(W, [i])).toThrow(RangeError);
    }
    for (const s of [-1, W.semisimpleRank, 0.5, Number.NaN]) {
      expect(() => api.subspets(W, [], [s])).toThrow(RangeError);
    }
    expect(() => api.subspets(api.torus(2), [], [0])).toThrow(RangeError);
  });

  it('retains the complete return action when ambient Frobenius exchanges components', () => {
    const W = api.rootdatum('sl', 2).product(api.rootdatum('sl', 2));
    const WF = api.spets(W, [
      [0, 1],
      [1, 0],
    ]);
    const T = api.subspets(WF, [], [0]);
    expect(T.inputF).toEqual(multiply(W.reflectionMatrices[0], WF.F));
    expect(T.order).toBe(4);
    expect(T.actCharacter([1, 0], 2)).toEqual([-1, 0]);
  });
});
