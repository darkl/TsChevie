import * as api from 'tschevie';
import { oddOrthogonalClassTypes } from 'tschevie/unipotent';
import assert from 'node:assert/strict';
import {
  verifyMixedCatalogFormulas,
  verifySO9GreenAllocations,
} from '../../test/fixtures/verify-odd-orthogonal-formula.ts';
import {
  verifyOddRegularExpressions,
  verifyOddRegularPolynomial,
} from '../../test/fixtures/verify-odd-orthogonal-regular.ts';

import {
  verifyOddJordanExpressions,
  verifyOddJordanLabels,
  verifyOddJordanTotals,
} from '../../test/fixtures/verify-odd-orthogonal-jordan.ts';

assert.equal(oddOrthogonalClassTypes, api.oddOrthogonalClassTypes);
verifyOddRegularExpressions(api);
verifyOddRegularPolynomial(api, 5);
for (const rank of [2, 3] as const) {
  verifyOddJordanTotals(api, rank);
  verifyOddJordanLabels(api, rank);
}
verifyOddJordanExpressions(api);
verifyMixedCatalogFormulas(api);
verifySO9GreenAllocations(api);
console.log('Installed odd orthogonal catalogs and rational torus expressions passed');
