import { describe, expect, it } from 'vitest';
import * as api from '../src/index.js';
import {
  semisimpleFixture,
  verifySemisimpleCase,
  verifySemisimpleFixtures,
} from './fixtures/verify-semisimple.ts';

describe('exact geometric semisimple elements', () => {
  for (const c of semisimpleFixture().cases) {
    it(`matches the complete pinned ${c.name} orbit and centralizer`, () => {
      verifySemisimpleCase(api, c);
    });
  }

  it('pins exact coordinate and component-action provenance', () => {
    verifySemisimpleFixtures(api);
  });

  it('keeps a C3 torus action in the root-free PGL3 centralizer', () => {
    const W = api.coxgroup('A', 2);
    const s = api.ss(W, [new api.Rational(1, 3), new api.Rational(1, 3)]);
    const C = api.centralizer(W, s);
    expect(C.connected.semisimpleRank).toBe(0);
    expect(C.componentGroupOrder).toBe(3n);
    expect(
      C.componentRepresentatives.filter((r) => r.rootPermutation.some((j, i) => i !== j)),
    ).toHaveLength(2);
  });

  it('returns the component swapping the two PGL4 A1 roots', () => {
    const W = api.coxgroup('A', 3);
    const C = api.centralizer(W, api.ss(W, [0, new api.Rational(1, 2), 0]));
    expect(C.simpleRootIndices).toEqual([0, 2]);
    expect(
      C.componentRepresentatives.map((r) => [r.rootPermutation[0], r.rootPermutation[2]]).sort(),
    ).toEqual([
      [0, 2],
      [2, 0],
    ]);
  });
});
