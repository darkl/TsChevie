import * as api from 'tschevie';
import { verifyReeF4Fixtures } from '../../test/fixtures/verify-ree-f4-classes.ts';
console.log('Installed Ree F4 class metadata passed: ' + JSON.stringify(verifyReeF4Fixtures(api)));
