import * as api from 'tschevie';
import { verifyF4GreenICCFixtures } from '../../test/fixtures/verify-f4-green-icc.ts';
console.log('Installed F4 Green and ICC passed: ' + JSON.stringify(verifyF4GreenICCFixtures(api)));
