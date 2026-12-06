import * as api from 'tschevie';
import { verifyGSpinFixtures } from '../../test/fixtures/verify-gspin-values.ts';
console.log('Installed GSpin exact values passed: ' + JSON.stringify(verifyGSpinFixtures(api)));
