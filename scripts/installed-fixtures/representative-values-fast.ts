import * as api from 'tschevie';
import { verifyRepresentativeFixtures } from '../../test/fixtures/representative.ts';
console.log(
  'Installed representative exact fixtures passed: ' +
    JSON.stringify(verifyRepresentativeFixtures(api)),
);
