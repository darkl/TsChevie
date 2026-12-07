import * as api from 'tschevie';
import { verifyHeckeFixtures } from '../../test/fixtures/verify-hecke-standard-basis.ts';

verifyHeckeFixtures(api);
console.log('Installed exact standard-basis Hecke products passed');
