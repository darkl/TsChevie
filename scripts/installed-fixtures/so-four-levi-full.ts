import * as api from 'tschevie';
import { verifySO4LeviFixtures } from '../../test/fixtures/verify-so-four-levi.ts';
console.log(
  'Installed exact coupled SO4 Levi maps passed: ' + JSON.stringify(verifySO4LeviFixtures(api)),
);
