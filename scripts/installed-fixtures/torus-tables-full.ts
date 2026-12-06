import * as api from 'tschevie';
import { verifyTorusFixtures } from '../../test/fixtures/verify-torus-tables.ts';
console.log('Installed exact torus tables passed: ' + JSON.stringify(verifyTorusFixtures(api)));
