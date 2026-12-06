import * as api from 'tschevie';
import { verifyTrialityA2LusztigFixtures } from '../../test/fixtures/verify-lusztig-triality-a2.ts';
import { verifyTrialityLusztigFixtures } from '../../test/fixtures/verify-lusztig-triality.ts';
console.log(
  'Installed exact triality Lusztig maps passed: ' +
    JSON.stringify(verifyTrialityLusztigFixtures(api)),
);
console.log(
  'Installed exact triality A2 Lusztig maps passed: ' +
    JSON.stringify(verifyTrialityA2LusztigFixtures(api)),
);
