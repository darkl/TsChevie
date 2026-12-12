import * as api from 'tschevie';
import { oddOrthogonalClassTypes } from 'tschevie/unipotent';
import assert from 'node:assert/strict';
import {
  verifyOddRegularExpressions,
  verifyOddRegularPolynomial,
} from '../../test/fixtures/verify-odd-orthogonal-regular.ts';

assert.equal(oddOrthogonalClassTypes, api.oddOrthogonalClassTypes);
verifyOddRegularExpressions(api);
verifyOddRegularPolynomial(api, 5);
console.log('Installed regular odd orthogonal catalog and rational torus expressions passed');
