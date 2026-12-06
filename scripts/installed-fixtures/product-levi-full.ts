import * as api from 'tschevie';
import { verifyProductLeviFixtures } from '../../test/fixtures/verify-product-levi.ts';
console.log(
  'Installed exact product Levi maps passed: ' + JSON.stringify(verifyProductLeviFixtures(api)),
);
