import * as api from 'tschevie';
import { verifySplitSO4Fixtures } from '../../test/fixtures/verify-split-so-four.ts';
console.log('Installed exact SO4 tables passed: ' + JSON.stringify(verifySplitSO4Fixtures(api)));
