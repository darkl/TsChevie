import * as api from 'tschevie';
import { verifyTrialityHCFixtures } from '../../test/fixtures/verify-harish-chandra-triality.ts';
console.log(
  'Installed exact triality HC maps passed: ' + JSON.stringify(verifyTrialityHCFixtures(api)),
);
