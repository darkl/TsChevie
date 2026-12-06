import * as api from 'tschevie';
import { verifyF4ClassFixtures } from '../../test/fixtures/verify-f4-class-metadata.ts';
console.log('Installed F4 class metadata passed: ' + JSON.stringify(verifyF4ClassFixtures(api)));
