import * as api from 'tschevie';
import { verifyBCLusztigFixtures } from '../../test/fixtures/verify-lusztig-bc.ts';
console.log(
  'Installed exact B/C Lusztig maps passed: ' + JSON.stringify(verifyBCLusztigFixtures(api)),
);
