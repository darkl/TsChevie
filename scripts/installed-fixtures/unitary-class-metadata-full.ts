import * as api from 'tschevie';
import { verifyUnitaryClassFixtures } from '../../test/fixtures/verify-unitary-class-metadata.ts';
console.log(
  'Installed unitary class metadata passed: ' + JSON.stringify(verifyUnitaryClassFixtures(api)),
);
