import assert from 'node:assert/strict';
import { readFixture } from '../../test/fixtures/FixtureIO.ts';
import {
  verifyOrthogonalD4FrameContributions,
  verifyOrthogonalD4FrameTables,
} from '../../test/fixtures/verify-orthogonal-centralizer-frame.ts';
import { verifyComponentCycleExchange } from '../../test/fixtures/verify-component-cycle-exchange.ts';
import { verifyOrthogonalCycleTransport } from '../../test/fixtures/verify-orthogonal-cycle-transport.ts';
import { verifyProjectiveLifts } from '../../test/fixtures/verify-projective-orthogonal-lifts.ts';
import { verifyOrthogonalMixedFixtures } from '../../test/fixtures/verify-orthogonal-mixed-classes.ts';
import {
  verifySimultaneousReturn,
  verifySimultaneousTransport,
} from '../../test/fixtures/verify-simultaneous-transport.ts';
import * as api from 'tschevie';
import * as unipotent from 'tschevie/unipotent';
import { verifyContributionFixtures } from '../../test/fixtures/verify-deligne-lusztig-contributions.ts';
import {
  deligneLusztigMixedFixture,
  verifyDeligneLusztigMixedCase,
} from '../../test/fixtures/verify-deligne-lusztig-mixed.ts';

assert.equal(api.deligneLusztigMixedValue, unipotent.deligneLusztigMixedValue);
assert.equal(api.DeligneLusztigMixedValue, unipotent.DeligneLusztigMixedValue);
for (const c of deligneLusztigMixedFixture().cases) {
  verifyDeligneLusztigMixedCase(api, c);
}
console.log(
  'Installed exact mixed Deligne-Lusztig values passed: 24 cases, all individual symbolic Green terms and exact torus-character phases',
);

assert.equal(
  api.deligneLusztigContributionExpression,
  unipotent.deligneLusztigContributionExpression,
);
assert.equal(
  api.DeligneLusztigContributionExpression,
  unipotent.DeligneLusztigContributionExpression,
);
console.log(
  `Installed exact component contribution expressions passed: ${verifyContributionFixtures(api)}`,
);

console.log(
  `Installed exact orthogonal mixed classes and contribution formulas passed: ${verifyOrthogonalMixedFixtures(api)}`,
);

for (const q of [3, 5]) {
  assert.equal(verifyOrthogonalD4FrameContributions(api, q, true), 2);
  verifySimultaneousTransport(api, q);
}
verifySimultaneousReturn(api);
verifyOrthogonalCycleTransport(api);
verifyComponentCycleExchange(api);
console.log('Installed simultaneous orthogonal actions and signed Green sums passed');
const halfSpinFrames = readFixture(
  'half-spin-values.json',
  new URL('../../test/fixtures/oracles/half-spin-values.json', import.meta.url),
);
assert.equal(verifyOrthogonalD4FrameTables(api, halfSpinFrames), 520);
console.log(
  'Installed embedded orthogonal D frames passed: exact degree formulas, component transports and 520 generalized Green coefficients',
);

verifyProjectiveLifts(api);
console.log('Installed PSO16 lift and nonlift values passed for two disjoint sets of 64 points');
