import * as api from 'tschevie';
import { verifyICCCenterFixtures } from '../../test/fixtures/verify-icc-split-a-center.ts';
console.log(
  'Installed split A central-series ICC passed: ' + JSON.stringify(verifyICCCenterFixtures(api)),
);
