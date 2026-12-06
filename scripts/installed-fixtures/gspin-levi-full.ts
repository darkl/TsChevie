import * as api from 'tschevie';
import { verifyGSpinLeviFixtures } from '../../test/fixtures/verify-gspin-levi.ts';
console.log(
  'Installed exact GSpin/gpin Levi maps passed: ' + JSON.stringify(verifyGSpinLeviFixtures(api)),
);
