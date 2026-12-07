import * as api from 'tschevie';
import { verifySchurFixtures } from '../../test/fixtures/verify-hecke-type-a-schur.ts';

verifySchurFixtures(api);
console.log('Installed exact type-A Schur elements and standard trace identities passed');
