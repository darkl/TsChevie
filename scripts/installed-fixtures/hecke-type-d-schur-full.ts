import * as api from 'tschevie';
import { verifySchurDFixtures } from '../../test/fixtures/verify-hecke-type-d-schur.ts';

verifySchurDFixtures(api);
console.log(
  'Installed exact type-D Schur elements, split labels and standard trace identities passed',
);
