import * as api from 'tschevie';
import { verifyPrincipalICCHigherFixtures } from '../../test/fixtures/verify-principal-icc-higher.ts';
console.log(
  'Installed higher-rank principal ICC passed: ' +
    JSON.stringify(verifyPrincipalICCHigherFixtures(api)),
);
