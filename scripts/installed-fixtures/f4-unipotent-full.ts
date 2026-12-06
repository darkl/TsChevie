import * as api from 'tschevie';
import { verifyF4UnipotentFixtures } from '../../test/fixtures/verify-f4-unipotent.ts';
console.log(
  'Installed F4 character records and actual values passed: ' +
    JSON.stringify(verifyF4UnipotentFixtures(api)),
);
