import * as api from 'tschevie';
import { verifyICCTwistedDFixtures } from '../../test/fixtures/verify-icc-twisted-d.ts';
console.log(
  'Installed order-two D ICC passed: ' + JSON.stringify(verifyICCTwistedDFixtures(api, true)),
);
