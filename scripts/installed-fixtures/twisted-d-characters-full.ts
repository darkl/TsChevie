import * as api from 'tschevie';
import { verifyTwistedDCharacterFixtures } from '../../test/fixtures/verify-twisted-d-characters.ts';
console.log(
  'Installed order-two D characters passed: ' +
    JSON.stringify(verifyTwistedDCharacterFixtures(api)),
);
