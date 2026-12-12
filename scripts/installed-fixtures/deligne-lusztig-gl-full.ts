import assert from 'node:assert/strict';
import {
  specialLinearClassTypes,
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
console.log('Installed GL character and SL class and torus formula fixtures passed');
