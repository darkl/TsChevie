import * as api from 'tschevie';
import { verifyTwistedD2LeviFixtures } from '../../test/fixtures/verify-twisted-d-two-levi.ts';
console.log(
  'Installed exact twisted D2 Levi maps passed: ' +
    JSON.stringify(verifyTwistedD2LeviFixtures(api)),
);
