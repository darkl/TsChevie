import * as api from 'tschevie';
import { verifyKLFixtures } from '../../test/fixtures/verify-hecke-kl-basis.ts';

verifyKLFixtures(api);
console.log('Installed exact C-prime and bar coefficients passed');
