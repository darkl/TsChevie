import * as api from 'tschevie';
import { verifySpinTorusFixtures } from '../../test/fixtures/verify-gspin-values.ts';
console.log(
  'Installed Spin torus exact values passed: ' + JSON.stringify(verifySpinTorusFixtures(api)),
);
