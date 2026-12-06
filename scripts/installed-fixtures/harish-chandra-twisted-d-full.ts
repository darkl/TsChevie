import * as api from 'tschevie';
import { verifyTwistedDHCFixtures } from '../../test/fixtures/verify-harish-chandra-twisted-d.ts';
console.log(
  'Installed exact order-two D HC maps passed: ' + JSON.stringify(verifyTwistedDHCFixtures(api)),
);
