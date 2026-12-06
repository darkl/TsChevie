import * as api from 'tschevie';
import { verifyF4BadGreenICCFixtures } from '../../test/fixtures/verify-f4-bad-green-icc.ts';
console.log(
  'Installed bad-characteristic F4 Green and ICC passed: ' +
    JSON.stringify(verifyF4BadGreenICCFixtures(api)),
);
