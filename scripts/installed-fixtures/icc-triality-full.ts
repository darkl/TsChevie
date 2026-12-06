import * as api from 'tschevie';
import { verifyICCTrialityFixtures } from '../../test/fixtures/verify-icc-triality.ts';
console.log('Installed triality ICC passed: ' + JSON.stringify(verifyICCTrialityFixtures(api)));
