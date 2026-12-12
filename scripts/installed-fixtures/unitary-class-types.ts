import assert from 'node:assert/strict';
import * as api from 'tschevie';
import {
  verifySpecialUnitaryCounts,
  verifySpecialUnitaryMarks,
} from '../../test/fixtures/verify-special-unitary-class-types.ts';
import {
  SpecialUnitaryClassCatalog,
  SpecialUnitaryJordanCatalog,
  specialUnitaryClassTypes,
  UnitaryClassCatalog,
  unitaryClassTypes,
} from 'tschevie/unipotent';
import {
  verifyMixedUnitarySplitting,
  verifyRegularUnitarySplitting,
} from '../../test/fixtures/verify-special-unitary-jordan.ts';
import {
  verifySpecialUnitaryGreen,
  verifySpecialUnitaryTorus,
  verifySpecialUnitarySplitFormula,
  verifySpecialUnitaryObstruction,
} from '../../test/fixtures/verify-special-unitary-expressions.ts';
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
assert.equal(api.SpecialUnitaryJordanCatalog, SpecialUnitaryJordanCatalog);
assert.equal(api.specialUnitaryClassTypes, specialUnitaryClassTypes);
verifySpecialUnitaryCounts(api);
verifySpecialUnitaryMarks(api);
verifyRegularUnitarySplitting(api);
verifyMixedUnitarySplitting(api);
verifySpecialUnitaryGreen(api);
verifySpecialUnitaryTorus(api);
verifySpecialUnitarySplitFormula(api);
verifySpecialUnitaryObstruction(api);
verifyUnitaryTotals(api);
verifyUnitarySupply(api);
verifyEvenUnitaryReturn(api);
verifyOddUnitaryReturn(api);
verifyUnitaryMixedAllocation(api);
verifyUnitaryMiss(api);
console.log('Installed U and SU class counts, determinant constraints and torus formulas passed');
