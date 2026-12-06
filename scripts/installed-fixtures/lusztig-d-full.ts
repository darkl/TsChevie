import * as api from 'tschevie';
import { verifyDLusztigFixtures } from '../../test/fixtures/verify-lusztig-d.ts';
console.log(
  'Installed exact D Lusztig maps passed: ' + JSON.stringify(verifyDLusztigFixtures(api)),
);
