import { describe, expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import * as kernel from '../src/unipotent/green/GreenKernel.js';
import * as icc from '../src/unipotent/green/ICCTable.js';
import {
  mixedClassFixture,
  mixedFixtureInput,
  mixedMemberKey,
  verifyMixedClassCase,
} from './fixtures/verify-mixed-classes.ts';

function fixture(name: string) {
  const c = mixedClassFixture().cases.find((item) => item.name === name);
  if (c === undefined) {
    throw new Error('Missing mixed-class fixture: ' + name);
  }
  return c;
}

describe('mixed classes in one rational semisimple centralizer', () => {
  for (const c of mixedClassFixture().cases) {
    it(`matches every independent ${c.name} connected label and fusion orbit`, () => {
      verifyMixedClassCase(api, c);
    });
  }

  it('constructs classes on the actual coupled PGL4 centralizer without discarding its lattice', () => {
    const c = fixture('PGL4 split two-block F3');
    const { splitting } = mixedFixtureInput(api, c);
    const CF = splitting.classes[0].connectedFrobenius;
    const uc = api.unipotentClasses(CF, 3);
    expect(uc.group).toBe(CF.W);
    expect(uc.coset).toBe(CF);
    expect(uc.rationalClassesAt(3)).toHaveLength(4);
    expect(uc.typeAClassParameters).toHaveLength(4);
    expect(CF.W.rank).toBe(3);
    expect(CF.W.simpleroots).toEqual([
      [1, 0, 0],
      [0, 0, 1],
    ]);
  });

  it('fuses the two one-regular-block labels in PGL4 and retains the other two classes', () => {
    const c = fixture('PGL4 split two-block F3');
    const { splitting, rootBlocks } = mixedFixtureInput(api, c);
    const result = api.mixedClasses(splitting, 0);
    expect(result.connectedClasses).toHaveLength(4);
    expect(result.classes).toHaveLength(3);
    expect(result.classes.map((cl) => cl.members.length).sort()).toEqual([1, 1, 2]);
    const fused = result.classes.find((cl) => cl.members.length === 2);
    expect(fused?.members.map((row) => mixedMemberKey(result, row, rootBlocks)).sort()).toEqual(
      ['[[[1,1],[2]],0]', '[[[2],[1,1]],0]'].sort(),
    );
  });

  it('uses the C4 component rotations rather than all permutations of equal blocks', () => {
    const c = fixture('PGL8 C4 four-block F5');
    const { splitting, rootBlocks } = mixedFixtureInput(api, c);
    const result = api.mixedClasses(splitting, 0);
    const find = (key: string): number =>
      result.classes.findIndex((cl) =>
        cl.members.some((row) => mixedMemberKey(result, row, rootBlocks) === key),
      );
    const adjacent = find('[[[2],[2],[1,1],[1,1]],0]');
    const alternating = find('[[[2],[1,1],[2],[1,1]],0]');
    expect(adjacent).toBeGreaterThanOrEqual(0);
    expect(alternating).toBeGreaterThanOrEqual(0);
    expect(adjacent).not.toBe(alternating);
    expect(result.classes[adjacent].componentStabilizerOrder).toBe(1n);
    expect(result.classes[alternating].componentStabilizerOrder).toBe(2n);
    expect(result.classes).toHaveLength(6);
  });

  it('keeps equal flattened partitions in distinct two-block mixed classes', () => {
    const c = fixture('PGL8 split two-block F3');
    const { splitting, rootBlocks } = mixedFixtureInput(api, c);
    const result = api.mixedClasses(splitting, 0);
    const indices = ['[[[2,2],[1,1,1,1]],0]', '[[[2,1,1],[2,1,1]],0]'].map((key) =>
      result.classes.findIndex((cl) =>
        cl.members.some((row) => mixedMemberKey(result, row, rootBlocks) === key),
      ),
    );
    expect(indices.every((i) => i >= 0)).toBe(true);
    expect(indices[0]).not.toBe(indices[1]);
  });

  it('preserves the two rational regular SL2 classes with the same partition', () => {
    const c = fixture('SL2 identity F3');
    const { splitting } = mixedFixtureInput(api, c);
    const result = api.mixedClasses(splitting, 0);
    const regular = result.connectedClasses.filter(
      (row) => result.unipotentClasses.classes[row.geometricIndex].dimBu === 0,
    );
    expect(regular).toHaveLength(2);
    expect(regular.map((row) => row.componentIndex)).toEqual([0, 1]);
    expect(result.classes).toHaveLength(3);
    expect(result.classes.every((cl) => cl.members.length === 1)).toBe(true);
  });

  it('transports rooted fusion data under a reordering of the paired simple roots', () => {
    verifyMixedClassCase(api, fixture('PGL4 split two-block F3'), [2, 0, 1]);
    verifyMixedClassCase(api, fixture('PGL8 C4 four-block F5'), [6, 5, 4, 3, 2, 1, 0]);
  });

  it('keeps the two order-63 PGL3 semisimple classes distinct in their mixed labels', () => {
    const c = fixture('PGL3 C3 torus F4 component 0');
    const { splitting } = mixedFixtureInput(api, c);
    const results = splitting.classes.map((cl) => api.mixedClasses(splitting, cl));
    expect(results.map((result) => result.classes.length)).toEqual([1, 1, 1]);
    expect(new Set(results.map((result) => result.classes[0].label)).size).toBe(3);
    expect(results.map((result) => result.semisimpleClass.centralizerOrder).sort()).toEqual([
      27n,
      63n,
      63n,
    ]);
  });

  it('preserves rational component labels in the two SO4 factors of an SO8 involution', () => {
    const W = api.rootdatum('so', 8);
    const splitting = api.rationalSemisimpleClasses(
      W,
      api.ss(W, [new api.Rational(1, 2), new api.Rational(1, 2), 0, 0]),
      3,
    );
    const result = api.mixedClasses(splitting, 0);
    expect(result.connectedClasses).toHaveLength(25);
    expect(result.classes).toHaveLength(17);
    expect(result.classes.filter((cl) => cl.members.length === 1)).toHaveLength(9);
  });

  it('constructs mixed labels without Green or ICC factors', () => {
    const blocked = (): never => {
      throw new Error('Mixed class metadata must remain independent of value tables');
    };
    const green = vi.spyOn(kernel, 'greenFactorization').mockImplementation(blocked);
    const factors = vi.spyOn(icc, 'exactICCSeriesData').mockImplementation(blocked);
    try {
      verifyMixedClassCase(api, fixture('PGL4 split two-block F3'));
      verifyMixedClassCase(api, fixture('GL4 quadratic eigenspaces F3'));
      expect(green).not.toHaveBeenCalled();
      expect(factors).not.toHaveBeenCalled();
    } finally {
      green.mockRestore();
      factors.mockRestore();
    }
  });

  it('validates the selected rational class and freezes the complete certified result', () => {
    const { splitting } = mixedFixtureInput(api, fixture('PGL4 split two-block F3'));
    for (const index of [-1, 0.5, 100]) {
      expect(() => api.mixedClasses(splitting, index)).toThrow(RangeError);
    }
    expect(() => api.mixedClasses(splitting, { ...splitting.classes[0] })).toThrow(
      /supplied splitting|belong/,
    );
    const result = api.mixedClasses(splitting, splitting.classes[0]);
    for (const value of [
      result,
      result.classes,
      result.connectedClasses,
      result.componentActions,
      ...result.classes,
      ...result.connectedClasses,
      ...result.componentActions,
      ...result.classes.map((cl) => cl.members),
      ...result.componentActions.map((action) => action.permutation),
    ]) {
      expect(Object.isFrozen(value)).toBe(true);
    }
  });
});
