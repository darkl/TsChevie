import assert from 'node:assert/strict';
import * as api from 'tschevie';
import * as unipotent from 'tschevie/unipotent';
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
