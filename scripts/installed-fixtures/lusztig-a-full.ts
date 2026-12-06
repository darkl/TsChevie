import * as api from 'tschevie';
import { verifyLusztigFixtures } from '../../test/fixtures/verify-lusztig-a.ts';
console.log('Installed exact Lusztig maps passed: ' + JSON.stringify(verifyLusztigFixtures(api)));
