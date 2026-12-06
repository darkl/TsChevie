import * as api from 'tschevie';
import { verifyICCUnitaryFixtures } from '../../test/fixtures/verify-icc-unitary.ts';
console.log('Installed unitary ICC passed: ' + JSON.stringify(verifyICCUnitaryFixtures(api)));
