import * as api from 'tschevie';
import { verifyDCharacterFixtures } from '../../test/fixtures/verify-d-characters.ts';
console.log(
  'Installed split D characters passed: ' + JSON.stringify(verifyDCharacterFixtures(api)),
);
