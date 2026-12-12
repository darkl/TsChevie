import assert from 'node:assert/strict';
import * as api from 'tschevie';
import { UnitaryClassCatalog, unitaryClassTypes } from 'tschevie/unipotent';
import {
  verifyUnitarySupply,
  verifyUnitaryTotals,
} from '../../test/fixtures/verify-unitary-class-types.ts';
import {
  verifyEvenUnitaryReturn,
  verifyOddUnitaryReturn,
  verifyUnitaryMixedAllocation,
  verifyUnitaryMiss,
} from '../../test/fixtures/verify-unitary-expressions.ts';

assert.equal(api.UnitaryClassCatalog, UnitaryClassCatalog);
assert.equal(api.unitaryClassTypes, unitaryClassTypes);
verifyUnitaryTotals(api);
verifyUnitarySupply(api);
verifyEvenUnitaryReturn(api);
verifyOddUnitaryReturn(api);
verifyUnitaryMixedAllocation(api);
verifyUnitaryMiss(api);
console.log('Installed unitary Jordan polynomials, class sizes and exact torus formulas passed');
