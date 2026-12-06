import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import * as api from '../src/index.js';
import {
  verifyTrialityLusztigCase,
  verifyTrialityLusztigInventory,
} from './fixtures/verify-lusztig-triality.mjs';

const fixture = JSON.parse(
  readFileSync(new URL('./fixtures/oracles/lusztig-triality.json', import.meta.url), 'utf8'),
);

it('pins every triality torus and both nonsplit proper Levi maps exactly', () => {
  verifyTrialityLusztigInventory(fixture);
});

for (const c of fixture.cases) {
  it(`${c.family} orientation=${c.orientation} ${c.kind} torus=${c.torusIndex} frame=${c.permutation ?? 'standard'} within=${c.within}`, () => {
    verifyTrialityLusztigCase(api, c);
  });
}

it('distinguishes the signed central-node and arm-orbit inductions in both orientations', () => {
  for (const orientation of [0, 1]) {
    for (const [kind, trivial, steinberg] of [
      ['central-nonsplit', [1n, 0n, 0n, -1n, 0n, -1n, 0n, -1n], [0n, -1n, 0n, 1n, 1n, 0n, 0n, 1n]],
      ['arms-nonsplit', [1n, 0n, 0n, -1n, -1n, 0n, 0n, -1n], [0n, -1n, 0n, 1n, 0n, 1n, 0n, 1n]],
    ] as const) {
      const c = fixture.cases.find(
        (c) =>
          c.family === '3D4' &&
          c.orientation === orientation &&
          c.kind === kind &&
          c.permutation === null &&
          !c.within,
      )!;
      const group = new api.RootDatum(c.simpleRoots, c.simpleCoroots, { rank: c.rank });
      const input = new api.RootDatumCoset(group, c.F);
      const table = api.lusztigInduction(input, c.leviSimpleRoots, c.twistWord);
      expect(table.scalar).toEqual([steinberg, trivial]);
    }
  }
});
