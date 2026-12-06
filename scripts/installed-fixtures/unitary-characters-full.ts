import * as api from 'tschevie';
import { verifyUnitaryCharacterFixtures } from '../../test/fixtures/verify-unitary-characters.ts';
console.log(
  'Installed unitary characters passed: ' + JSON.stringify(verifyUnitaryCharacterFixtures(api)),
);
