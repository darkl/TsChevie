import assert from 'node:assert/strict';
import * as api from 'tschevie';
import {
  verifySpecialUnitaryCounts,
  verifySpecialUnitaryMarks,
} from '../../test/fixtures/verify-special-unitary-class-types.ts';
import {
  SpecialUnitaryClassCatalog,
  specialUnitaryClassTypes,
  UnitaryClassCatalog,
  unitaryClassTypes,
} from 'tschevie/unipotent';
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
assert.equal(api.SpecialUnitaryClassCatalog, SpecialUnitaryClassCatalog);
assert.equal(api.specialUnitaryClassTypes, specialUnitaryClassTypes);
verifySpecialUnitaryCounts(api);
verifySpecialUnitaryMarks(api);
verifyUnitaryTotals(api);
verifyUnitarySupply(api);
verifyEvenUnitaryReturn(api);
verifyOddUnitaryReturn(api);
verifyUnitaryMixedAllocation(api);
verifyUnitaryMiss(api);
console.log('Installed U and SU class counts, determinant constraints and U torus formulas passed');
