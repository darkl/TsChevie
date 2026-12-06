import * as api from 'tschevie';
import { verifyReeValueFixtures } from '../../test/fixtures/verify-ree-f4-values.ts';
console.log('Installed Ree actual values passed: ' + JSON.stringify(verifyReeValueFixtures(api)));
