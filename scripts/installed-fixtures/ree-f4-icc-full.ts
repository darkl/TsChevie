import * as api from 'tschevie';
import { verifyReeICCFixtures } from '../../test/fixtures/verify-ree-f4-icc.ts';
console.log(
  'Installed Ree ICC and generalized Green passed: ' + JSON.stringify(verifyReeICCFixtures(api)),
);
