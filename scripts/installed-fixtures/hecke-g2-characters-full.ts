import * as api from 'tschevie';
import { verifyHeckeG2Fixtures } from '../../test/fixtures/verify-hecke-g2-characters.ts';

verifyHeckeG2Fixtures(api);
console.log('Installed exact G2 character tables, root choices and dihedral relations passed');
