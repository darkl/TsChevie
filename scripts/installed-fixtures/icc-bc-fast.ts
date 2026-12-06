import * as api from 'tschevie';
import { verifyICCBCFixtures } from '../../test/fixtures/verify-icc-bc.ts';
console.log('Installed split B/C ICC passed: ' + JSON.stringify(verifyICCBCFixtures(api, true)));
