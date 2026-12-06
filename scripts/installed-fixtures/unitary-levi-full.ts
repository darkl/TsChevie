import * as api from 'tschevie';
import { verifyUnitaryLeviFixtures } from '../../test/fixtures/verify-unitary-levi.ts';
console.log(
  'Installed exact unitary Levi maps passed: ' + JSON.stringify(verifyUnitaryLeviFixtures(api)),
);
