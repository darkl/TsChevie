import * as api from 'tschevie';
import { verifyBCCharacterFixtures } from '../../test/fixtures/verify-bc-characters.ts';
console.log(
  'Installed split B/C characters passed: ' + JSON.stringify(verifyBCCharacterFixtures(api)),
);
