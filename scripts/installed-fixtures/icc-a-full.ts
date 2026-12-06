import * as api from 'tschevie';
import { verifyICCAFixtures } from '../../test/fixtures/verify-icc-a.ts';
console.log('Installed split A ICC passed: ' + JSON.stringify(verifyICCAFixtures(api)));
