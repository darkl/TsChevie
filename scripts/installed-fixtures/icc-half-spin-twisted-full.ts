import * as api from 'tschevie';
import { verifyICCHalfSpinTwistedFixtures } from '../../test/fixtures/verify-icc-half-spin-twisted.ts';
console.log(
  'Installed kernel-preserving half-spin ICC passed: ' +
    JSON.stringify(verifyICCHalfSpinTwistedFixtures(api)),
);
