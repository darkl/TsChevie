import * as api from 'tschevie';
import { verifySpinDClassFixtures } from '../../test/fixtures/verify-spin-d-class-metadata.ts';
console.log(
  'Installed Spin D class metadata passed: ' + JSON.stringify(verifySpinDClassFixtures(api)),
);
