import * as api from 'tschevie';
import { verifySplitTypeAFixtures } from '../../test/fixtures/verify-split-a-values.ts';
console.log(
  'Installed split type A exact values passed: ' + JSON.stringify(verifySplitTypeAFixtures(api)),
);
