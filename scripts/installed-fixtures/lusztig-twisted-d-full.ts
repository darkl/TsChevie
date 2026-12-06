import * as api from 'tschevie';
import { verifyTwistedDLusztigFixtures } from '../../test/fixtures/verify-lusztig-twisted-d.ts';
console.log(
  'Installed exact order-two D Lusztig maps passed: ' +
    JSON.stringify(verifyTwistedDLusztigFixtures(api)),
);
