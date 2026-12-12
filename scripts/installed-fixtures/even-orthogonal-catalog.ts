import assert from 'node:assert/strict';
import * as api from 'tschevie';
import { EvenOrthogonalJordanCatalog, evenOrthogonalClassTypes } from 'tschevie/unipotent';
import {
  verifyEvenMarkedFormulas,
  verifyEvenNonsplitFormulas,
  verifyEvenPrimaryOrientation,
  verifyEvenSimultaneousFormulas,
} from '../../test/fixtures/verify-even-orthogonal-formulas.ts';
import {
  verifyEvenJordanLabels,
  verifyEvenJordanStrata,
  verifyEvenJordanTotals,
} from '../../test/fixtures/verify-even-orthogonal-jordan.ts';
import {
  verifyEvenRegularCounts,
  verifyEvenRegularLabels,
} from '../../test/fixtures/verify-even-orthogonal-regular.ts';

assert.equal(evenOrthogonalClassTypes, api.evenOrthogonalClassTypes);
assert.equal(EvenOrthogonalJordanCatalog, api.EvenOrthogonalJordanCatalog);
verifyEvenRegularCounts(api, 4);
verifyEvenRegularLabels(api);
verifyEvenJordanTotals(api, 4);
verifyEvenJordanLabels(api);
verifyEvenJordanStrata(api);
verifyEvenSimultaneousFormulas(api);
verifyEvenMarkedFormulas(api);
verifyEvenNonsplitFormulas(api);
verifyEvenPrimaryOrientation(api);
console.log('Installed even SO counts, Jordan labels and marked expressions passed');
