import * as api from 'tschevie';
import { verifySchurBFixtures } from '../../test/fixtures/verify-hecke-type-b-schur.ts';

verifySchurBFixtures(api);
console.log('Installed exact type-B/C Schur elements and standard trace identities passed');
