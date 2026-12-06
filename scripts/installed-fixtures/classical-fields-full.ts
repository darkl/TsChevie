import * as api from 'tschevie';
import { verifyClassicalFieldFixtures } from '../../test/fixtures/verify-classical-fields.ts';
console.log(
  'Installed classical field metadata passed: ' + JSON.stringify(verifyClassicalFieldFixtures(api)),
);
