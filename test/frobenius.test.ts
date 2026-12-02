import { describe, expect, it } from 'vitest';
import { Frobenius, coxgroup, rootdatum, spets, torus } from '../src/index.js';

describe('CHEVIE Frobenius conventions', () => {
  it('uses the inverse root permutation for Frobenius, including triality', () => {
    const WF = rootdatum('3D4');
    expect(WF.phi.slice(0, 4)).toEqual([1, 3, 2, 0]);
    const F = Frobenius(WF);
    expect(F(0)).toBe(3);
    expect(F(0, -1)).toBe(1);
    expect(F(0, 3)).toBe(0);
    expect(WF.actCharacter(WF.W.simpleroots[0])).toEqual(WF.W.simpleroots[1]);
  });

  it('retains the negative central action in unitary GL3', () => {
    const WF = rootdatum('u', 3);
    expect(WF.F).toEqual([
      [0, 0, -1],
      [0, -1, 0],
      [-1, 0, 0],
    ]);
    expect(WF.actCocharacter([1, 1, 1])).toEqual([-1, -1, -1]);
    expect(WF.phi.slice(0, 2)).toEqual([1, 0]);
  });

  it('normalizes arbitrary root normalizers to the positive chamber', () => {
    const W = coxgroup('A', 2);
    const WF = spets(W, W.reflectionMatrices[0]);
    expect(WF.F).toEqual([
      [1, 0],
      [0, 1],
    ]);
    expect(WF.phi).toEqual([0, 1, 2, 3, 4, 5]);
  });

  it('keeps a nontrivial torus action with no roots', () => {
    const T = torus([
      [0, -1],
      [1, -1],
    ]);
    expect(T.W.rank).toBe(2);
    expect(T.F).toEqual([
      [0, -1],
      [1, -1],
    ]);
    expect(T.actCharacter([1, 0], 3)).toEqual([1, 0]);
    expect(T.actCocharacter([1, 0])).toEqual([-1, -1]);
    expect(() =>
      spets(coxgroup('A', 2), [
        [1, 1],
        [0, 1],
      ]),
    ).toThrow();
  });
});

it.each(['3D4sc', '3gpin8', '2E6', '2E6sc', '2CE6'] as const)(
  '%s acts on the complete paired lattices',
  (name) => {
    const WF = rootdatum(name),
      W = WF.W;
    expect(WF.F).toHaveLength(W.rank);
    for (let i = 0; i < W.roots.length; i++) {
      expect(WF.actCharacter(W.roots[i])).toEqual(W.roots[WF.phi[i]]);
      expect(WF.actCocharacter(W.coroots[i])).toEqual(W.coroots[WF.phi[i]]);
    }
  },
);

it('rejects nonunimodular, infinite-order, and root/coroot incompatible actions', () => {
  expect(() => torus([[2]])).toThrow();
  expect(() =>
    torus([
      [1, 1],
      [0, 1],
    ]),
  ).toThrow(/finite order/);
  expect(() => spets(coxgroup('B', 2), [1, 0])).toThrow();
});
