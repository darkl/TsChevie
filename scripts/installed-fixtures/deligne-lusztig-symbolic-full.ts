import * as api from 'tschevie';
import { verifySymbolicGL2Fixtures } from '../../test/fixtures/verify-deligne-lusztig-symbolic.ts';

console.log(
  `Installed q-free symbolic Deligne-Lusztig formulas passed: ${JSON.stringify(verifySymbolicGL2Fixtures(api))}`,
);
