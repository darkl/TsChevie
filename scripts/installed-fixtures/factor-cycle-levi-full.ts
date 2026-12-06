import * as api from 'tschevie';
import { verifyFactorCycleLeviFixtures } from '../../test/fixtures/verify-factor-cycle-levi.ts';

console.log(
  'Installed exact Frobenius-cycle Levi maps passed: ' +
    JSON.stringify(verifyFactorCycleLeviFixtures(api)),
);
