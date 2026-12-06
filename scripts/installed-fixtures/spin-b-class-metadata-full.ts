import * as api from 'tschevie';
import { verifySpinBClassFixtures } from '../../test/fixtures/verify-spin-b-class-metadata.ts';
console.log(
  'Installed Spin B class metadata passed: ' + JSON.stringify(verifySpinBClassFixtures(api)),
);
