import * as api from 'tschevie';
import {
  deligneLusztigSpFixture,
  verifyDeligneLusztigSpCase,
} from '../../test/fixtures/verify-deligne-lusztig-sp.ts';

const cases = deligneLusztigSpFixture().cases;
for (const c of cases) {
  verifyDeligneLusztigSpCase(api, c);
}
console.log(
  `Installed independent symplectic mixed values passed: ${cases.length} complete/partial flag cases, exact coefficients, both rational transvection labels and central character phases`,
);
