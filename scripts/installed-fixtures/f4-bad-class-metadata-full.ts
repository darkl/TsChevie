import * as api from 'tschevie';
import { verifyF4BadClassFixtures } from '../../test/fixtures/verify-f4-bad-class-metadata.ts';
console.log(
  'Installed bad-characteristic F4 class metadata passed: ' +
    JSON.stringify(verifyF4BadClassFixtures(api)),
);
