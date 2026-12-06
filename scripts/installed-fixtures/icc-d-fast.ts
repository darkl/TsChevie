import * as api from 'tschevie';
import { verifyICCDFixtures } from '../../test/fixtures/verify-icc-d.ts';
console.log('Installed split D ICC passed: ' + JSON.stringify(verifyICCDFixtures(api, true)));
