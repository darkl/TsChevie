import * as api from 'tschevie';
import { verifyTwistedD2Fixtures } from '../../test/fixtures/verify-twisted-d-two.ts';
console.log('Installed exact twisted D2 passed: ' + JSON.stringify(verifyTwistedD2Fixtures(api)));
