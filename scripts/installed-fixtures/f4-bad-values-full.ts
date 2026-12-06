import * as api from 'tschevie';
import { verifyF4BadValueFixtures } from '../../test/fixtures/verify-f4-bad-values.ts';
console.log(
  'Installed bad-characteristic F4 actual values passed: ' +
    JSON.stringify(verifyF4BadValueFixtures(api)),
);
