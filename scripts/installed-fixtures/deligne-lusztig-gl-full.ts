import assert from 'node:assert/strict';
import {
  specialLinearClassTypes,
  ProjectiveLinearClassCatalog,
  ProjectiveLinearJordanCatalog,
  projectiveLinearClassTypes,
  SpecialLinearClassCatalog,
  SpecialLinearJordanCatalog,
} from 'tschevie/unipotent';
import {
  verifySpecialLinearCounts,
  verifySpecialLinearMarks,
} from '../../test/fixtures/verify-special-linear-class-types.ts';
import * as api from 'tschevie';
import { verifyMixedLinearSplitting } from '../../test/fixtures/verify-special-linear-jordan.ts';
import {
  verifySplitLinearFormula,
  verifySpecialLinearObstruction,
  verifySpecialLinearGreen,
} from '../../test/fixtures/verify-special-linear-expressions.ts';
import {
  verifyProjectiveLinearCounts,
  verifyProjectiveLinearStabilizers,
} from '../../test/fixtures/verify-projective-linear-class-types.ts';
import {
  verifyProjectiveJordanDescent,
  verifyProjectiveJordanFrobenius,
} from '../../test/fixtures/verify-projective-linear-jordan.ts';
import {
  verifyProjectiveMixedFormula,
  verifyProjectiveReturnFormula,
  verifyProjectiveFormulaLabels,
} from '../../test/fixtures/verify-projective-linear-expressions.ts';
import { verifyDeligneLusztigGLFixtures } from '../../test/fixtures/verify-deligne-lusztig-gl.ts';

assert.equal(api.SpecialLinearClassCatalog, SpecialLinearClassCatalog);
assert.equal(api.specialLinearClassTypes, specialLinearClassTypes);
verifySpecialLinearCounts(api);
verifySpecialLinearMarks(api);
assert.equal(api.SpecialLinearJordanCatalog, SpecialLinearJordanCatalog);
verifyMixedLinearSplitting(api);
verifySplitLinearFormula(api);
verifySpecialLinearObstruction(api);
verifySpecialLinearGreen(api);
verifyDeligneLusztigGLFixtures(api);
assert.equal(api.ProjectiveLinearClassCatalog, ProjectiveLinearClassCatalog);
assert.equal(api.projectiveLinearClassTypes, projectiveLinearClassTypes);
verifyProjectiveLinearCounts(api);
verifyProjectiveLinearStabilizers(api);
assert.equal(api.ProjectiveLinearJordanCatalog, ProjectiveLinearJordanCatalog);
verifyProjectiveJordanDescent(api);
verifyProjectiveJordanFrobenius(api);
verifyProjectiveMixedFormula(api);
verifyProjectiveReturnFormula(api);
verifyProjectiveFormulaLabels(api);
console.log('Installed linear character, SL and projective formula fixtures passed');

import {
  verifyDeterminantCharacterRelation,
  verifyDeterminantCharacterRestriction,
  verifyMixedDeterminantCharacters,
} from '../../test/fixtures/verify-determinant-torus-character.ts';
verifyDeterminantCharacterRelation(api, false);
verifyDeterminantCharacterRestriction(api, false);
verifyMixedDeterminantCharacters(api, false);
console.log(
  'Installed determinant-kernel character presentation, twists and rational labels passed',
);

import {
  verifyProjectiveCharacterLattice,
  verifyProjectiveCharacterTransport,
  verifyProjectiveMixedCharacters,
} from '../../test/fixtures/verify-projective-torus-character.ts';
verifyProjectiveCharacterLattice(api, false);
verifyProjectiveCharacterTransport(api, false);
verifyProjectiveMixedCharacters(api, false);
console.log('Installed projective character lattice, scalar pullback and mixed transport passed');
