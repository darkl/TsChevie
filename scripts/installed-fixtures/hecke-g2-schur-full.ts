import * as api from 'tschevie';
import { verifyG2SchurFixtures } from '../../test/fixtures/verify-hecke-g2-schur.ts';

verifyG2SchurFixtures(api);
console.log('Installed exact G2 Schur elements, root choices and standard trace identities passed');
