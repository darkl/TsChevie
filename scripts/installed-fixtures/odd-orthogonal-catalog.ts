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

import {
  verifyOddSOCharacterParameters,
  verifyOddSOCharacterSpecialization,
  verifyOddSOMixedCharacters,
  verifyOddSOHigherCharacters,
} from '../../test/fixtures/verify-odd-so-torus-character.ts';
for (const swapped of [false, true]) {
  verifyOddSOCharacterParameters(api, swapped);
  verifyOddSOCharacterSpecialization(api, swapped);
}
verifyOddSOMixedCharacters(api);
verifyOddSOHigherCharacters(api);
console.log('Installed odd SO cyclic character parameters and mixed typed arguments passed');

import { verifySO5Literature } from '../../test/fixtures/verify-so5-literature.ts';
verifySO5Literature(api);
console.log('Installed SO5 symbolic literature values and scalar-quotient frame passed');
