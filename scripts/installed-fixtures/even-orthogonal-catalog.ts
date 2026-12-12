import assert from 'node:assert/strict';
import * as api from 'tschevie';
import { evenOrthogonalClassTypes } from 'tschevie/unipotent';
import {
  verifyEvenRegularCounts,
  verifyEvenRegularLabels,
} from '../../test/fixtures/verify-even-orthogonal-regular.ts';

assert.equal(evenOrthogonalClassTypes, api.evenOrthogonalClassTypes);
verifyEvenRegularCounts(api, 4);
verifyEvenRegularLabels(api);
console.log('Installed even SO class counts and marked expressions passed');
