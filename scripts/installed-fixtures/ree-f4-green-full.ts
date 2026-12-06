import * as api from 'tschevie';
import { verifyReeGreenFixtures } from '../../test/fixtures/verify-ree-f4-green.ts';
console.log(
  'Installed Ree F4 Springer and ordinary Green passed: ' +
    JSON.stringify(verifyReeGreenFixtures(api)),
);
