import { describe, expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import * as kernel from '../src/unipotent/green/GreenKernel.js';
import * as enumeration from '../src/coxeter/WeylEnumeration.js';
import {
  torusIntersectionFixture,
  torusIntersectionInput,
  verifyTorusIntersectionCase,
} from './fixtures/verify-torus-intersection.ts';

function fixture(name: string) {
  const found = torusIntersectionFixture().cases.find((c) => c.name === name);
  if (found === undefined) {
    throw new Error('Missing torus-intersection fixture: ' + name);
  }
  return found;
}

describe('rational semisimple classes in an embedded finite torus', () => {
  for (const c of torusIntersectionFixture().cases) {
    it(`matches every exact point and component transport for ${c.name}`, () => {
      verifyTorusIntersectionCase(api, c);
    });
  }

  it('retains one PGL4 (211)-torus point with both distinct connected-centralizer transports', () => {
    const result = verifyTorusIntersectionCase(api, fixture('PGL4-F3-split-211'));
    expect(result.points).toHaveLength(1);
    const transports = result.points[0].transports;
    expect(transports).toHaveLength(2);
    expect(new Set(transports.map((t) => JSON.stringify(t.centralizerTorus.F))).size).toBe(2);
    expect(transports.map((t) => t.relativeWord).sort()).toEqual([[0], [1]]);
    expect(verifyTorusIntersectionCase(api, fixture('PGL4-F3-nonsplit-211')).points).toEqual([]);
  });

  it('retains separate component transports even when their root-free torus matrices coincide', () => {
    const result = verifyTorusIntersectionCase(api, fixture('PGL3-F4-component-0-111'));
    expect(result.points).toHaveLength(2);
    for (const point of result.points) {
      expect(point.transports).toHaveLength(3);
      expect(new Set(point.transports.map((t) => JSON.stringify(t.centralizerTorus.F))).size).toBe(
        1,
      );
    }
  });

  it('transports torus and centralizer embeddings through reordered paired roots', () => {
    verifyTorusIntersectionCase(api, fixture('PGL4-F3-split-211'), [2, 0, 1]);
    verifyTorusIntersectionCase(api, fixture('PGL4-F3-nonsplit-22'), [2, 1, 0]);
    verifyTorusIntersectionCase(api, fixture('GL5-F3-two-eigenspaces-32'), [3, 1, 0, 2]);
  });

  it('uses point orbits and finite components independently of Green or full Weyl enumeration', () => {
    const blocked = (): never => {
      throw new Error('Unexpected table or full Weyl enumeration');
    };
    const green = vi.spyOn(kernel, 'greenFactorization').mockImplementation(blocked);
    const weyl = vi.spyOn(enumeration, 'enumerateWeylGroup').mockImplementation(blocked);
    try {
      verifyTorusIntersectionCase(api, fixture('PGL4-F3-split-211'));
      expect(green).not.toHaveBeenCalled();
      expect(weyl).not.toHaveBeenCalled();
    } finally {
      green.mockRestore();
      weyl.mockRestore();
    }
  });

  it('validates ownership, rational selection and explicit complete-enumeration limits', () => {
    const { splitting, torus, W } = torusIntersectionInput(api, fixture('PGL4-F3-split-211'));
    for (const selected of [-1, 0.5, 10]) {
      expect(() => api.semisimpleTorusIntersection(splitting, torus, selected)).toThrow(RangeError);
    }
    expect(() =>
      api.semisimpleTorusIntersection(splitting, torus, { ...splitting.classes[0] }),
    ).toThrow(/belong|supplied splitting/);
    const other = api.subspets(api.rootdatum('pgl', 4), [], [0]);
    expect(() => api.semisimpleTorusIntersection(splitting, other)).toThrow(/ambient|owner|datum/);
    expect(() => api.semisimpleTorusIntersection(splitting, api.subspets(W, [0]))).toThrow(
      /torus|root.free/,
    );
    for (const maximumPoints of [0, -1, 1.5, Infinity, 15]) {
      expect(() => api.semisimpleTorusIntersection(splitting, torus, 0, { maximumPoints })).toThrow(
        RangeError,
      );
    }
    for (const maximumElements of [0, -1, 1.5, Infinity, 2]) {
      expect(() =>
        api.semisimpleTorusIntersection(splitting, torus, 0, { maximumElements }),
      ).toThrow(RangeError);
    }
    expect(
      api.semisimpleTorusIntersection(splitting, torus, 0, {
        maximumPoints: 16,
        maximumElements: 3,
      }).points,
    ).toHaveLength(1);
  });

  it('freezes points and all actual transport records', () => {
    const result = verifyTorusIntersectionCase(api, fixture('PGL4-F3-split-211'));
    for (const value of [
      result,
      result.points,
      result.torusInvariants,
      ...result.points,
      ...result.points.map((p) => p.transports),
      ...result.points.map((p) => p.geometricTransporter),
      ...result.points.flatMap((p) => p.transports),
      ...result.points.flatMap((p) => p.transports.map((t) => t.weylWord)),
      ...result.points.flatMap((p) => p.transports.map((t) => t.relativeWord)),
      ...result.points.flatMap((p) => p.transports.map((t) => t.weylMatrix)),
    ]) {
      expect(Object.isFrozen(value)).toBe(true);
    }
  });
});
