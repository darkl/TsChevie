import assert from 'node:assert/strict';
import * as api from 'tschevie';
import {
  verifySpecialUnitaryCounts,
  verifySpecialUnitaryMarks,
} from '../../test/fixtures/verify-special-unitary-class-types.ts';
import {
  ProjectiveUnitaryClassCatalog,
  ProjectiveUnitaryJordanCatalog,
  projectiveUnitaryClassTypes,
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

import {
  verifyProjectiveUnitaryLabels,
  verifyProjectiveUnitaryScalars,
} from '../../test/fixtures/verify-projective-unitary-class-types.ts';

import {
  verifyProjectiveUnitaryJordanDescent,
  verifyProjectiveUnitaryJordanFrobenius,
} from '../../test/fixtures/verify-projective-unitary-jordan.ts';

import {
  verifyProjectiveUnitaryMixedFormula,
  verifyProjectiveUnitaryAllocation,
  verifyProjectiveUnitaryFormulaLabels,
  verifyProjectiveUnitaryReturnPolynomials,
} from '../../test/fixtures/verify-projective-unitary-expressions.ts';

verifyProjectiveUnitaryMixedFormula(api);
verifyProjectiveUnitaryAllocation(api);
verifyProjectiveUnitaryFormulaLabels(api);
verifyProjectiveUnitaryReturnPolynomials(api);
assert.equal(api.ProjectiveUnitaryJordanCatalog, ProjectiveUnitaryJordanCatalog);
verifyProjectiveUnitaryJordanDescent(api);
verifyProjectiveUnitaryJordanFrobenius(api);
assert.equal(api.ProjectiveUnitaryClassCatalog, ProjectiveUnitaryClassCatalog);
assert.equal(api.projectiveUnitaryClassTypes, projectiveUnitaryClassTypes);
verifyProjectiveUnitaryLabels(api);
verifyProjectiveUnitaryScalars(api);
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
console.log('Installed U, SU and PGU class records and supported torus formulas passed');

import {
  verifyMixedUnitaryCharacterParameters,
  verifyUnitaryCharacterBoundaries,
  verifyUnitaryCharacterSpecialization,
  verifyUnitaryCharacterScope,
} from '../../test/fixtures/verify-unitary-torus-character.ts';

for (const swapped of [false, true]) {
  verifyMixedUnitaryCharacterParameters(api, swapped);
  verifyUnitaryCharacterSpecialization(api, swapped);
}
verifyUnitaryCharacterBoundaries(api);
verifyUnitaryCharacterScope(api);
console.log('Installed unitary cyclic character moduli and inverse Frobenius arguments passed');

import {
  verifyDeterminantCharacterRelation,
  verifyDeterminantCharacterRestriction,
  verifyMixedDeterminantCharacters,
} from '../../test/fixtures/verify-determinant-torus-character.ts';
verifyDeterminantCharacterRelation(api, true);
verifyDeterminantCharacterRestriction(api, true);
verifyMixedDeterminantCharacters(api, true);
console.log(
  'Installed determinant-kernel character presentation, twists and rational labels passed',
);

import {
  verifyProjectiveCharacterLattice,
  verifyProjectiveCharacterTransport,
  verifyProjectiveMixedCharacters,
} from '../../test/fixtures/verify-projective-torus-character.ts';
verifyProjectiveCharacterLattice(api, true);
verifyProjectiveCharacterTransport(api, true);
verifyProjectiveMixedCharacters(api, true);
console.log('Installed projective character lattice, scalar pullback and mixed transport passed');
