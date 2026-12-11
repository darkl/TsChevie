import assert from 'node:assert/strict';
import { verifyOrthogonalMixedFixtures } from '../../test/fixtures/verify-orthogonal-mixed-classes.ts';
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
