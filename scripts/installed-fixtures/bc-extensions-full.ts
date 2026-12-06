import * as api from 'tschevie';
import { verifyBCExtensionFixtures } from '../../test/fixtures/verify-bc-extensions.ts';
console.log('Installed B/C extensions passed: ' + JSON.stringify(verifyBCExtensionFixtures(api)));
