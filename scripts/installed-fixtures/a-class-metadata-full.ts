import * as api from 'tschevie';
import { verifyAClassFixtures } from '../../test/fixtures/verify-a-class-metadata.ts';
console.log(
  'Installed split A class metadata passed: ' + JSON.stringify(verifyAClassFixtures(api)),
);
