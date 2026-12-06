import * as api from 'tschevie';
import { verifyReeCharacterFixtures } from '../../test/fixtures/verify-ree-f4-characters.ts';
console.log(
  'Installed standalone Ree characters passed: ' + JSON.stringify(verifyReeCharacterFixtures(api)),
);
