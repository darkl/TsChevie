import * as api from 'tschevie';
import { verifyDHarishChandraFixtures } from '../../test/fixtures/verify-harish-chandra-d.ts';
console.log(
  'Installed exact D HC maps passed: ' + JSON.stringify(verifyDHarishChandraFixtures(api)),
);
