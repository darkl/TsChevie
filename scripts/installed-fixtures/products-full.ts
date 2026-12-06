import * as api from 'tschevie';
import { verifyProductFixtures } from '../../test/fixtures/verify-products.ts';
console.log(
  'Installed exact direct products passed: ' + JSON.stringify(verifyProductFixtures(api)),
);
