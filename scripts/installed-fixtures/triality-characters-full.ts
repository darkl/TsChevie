import * as api from 'tschevie';
import { verifyTrialityCharacterFixtures } from '../../test/fixtures/verify-triality-characters.ts';
console.log(
  'Installed triality characters passed: ' + JSON.stringify(verifyTrialityCharacterFixtures(api)),
);
