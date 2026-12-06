import * as api from 'tschevie';
import { verifyBCHarishChandraFixtures } from '../../test/fixtures/verify-harish-chandra-bc.ts';
console.log(
  'Installed exact B/C HC maps passed: ' + JSON.stringify(verifyBCHarishChandraFixtures(api)),
);
