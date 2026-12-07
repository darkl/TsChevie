import * as api from 'tschevie';
import { verifyFactorCycleTableFixtures } from '../../test/fixtures/verify-factor-cycle-tables.ts';

verifyFactorCycleTableFixtures(api);
console.log('Installed exact cyclic-factor Green, unipotent, character and ICC tables passed');
