import { expect, it } from 'vitest';
import * as api from '../src/index.js';
import { selfDualCycleFixtures } from './fixtures/deligne-lusztig-self-dual-cycles.ts';
import {
  verifySelfDualCycleCase,
  verifySelfDualCycleRankTwo,
  verifySymplecticIdentityOracleSources,
} from './fixtures/verify-deligne-lusztig-self-dual-cycles.ts';

for (const form of ['sp', 'csp'] as const) {
  for (const fixture of selfDualCycleFixtures) {
    if (form === 'sp' && fixture.similitudeOnly === true) {
      continue;
    }
    it(`${form}: ${fixture.name} retains every labeled point and exact symplectic Green degree`, () => {
      verifySelfDualCycleCase(api, fixture, form);
    });
  }
}

it('pins the fifteen complete rank-two/rank-three identity Green rows to Julia', () => {
  expect(verifySymplecticIdentityOracleSources(api)).toBe(15);
});

it('agrees with all established rank-two identity rational-class fixtures', () => {
  expect(verifySelfDualCycleRankTwo(api)).toBe(15);
});
