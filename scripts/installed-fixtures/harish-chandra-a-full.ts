import * as api from 'tschevie';
import { verifyHarishChandraFixtures } from '../../test/fixtures/verify-harish-chandra-a.ts';
console.log(
  'Installed exact Harish-Chandra maps passed: ' + JSON.stringify(verifyHarishChandraFixtures(api)),
);
