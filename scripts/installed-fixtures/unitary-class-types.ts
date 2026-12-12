import assert from 'node:assert/strict';
import * as api from 'tschevie';
import { UnitaryClassCatalog, unitaryClassTypes } from 'tschevie/unipotent';
import {
  verifyUnitarySupply,
  verifyUnitaryTotals,
} from '../../test/fixtures/verify-unitary-class-types.ts';

assert.equal(api.UnitaryClassCatalog, UnitaryClassCatalog);
assert.equal(api.unitaryClassTypes, unitaryClassTypes);
verifyUnitaryTotals(api);
verifyUnitarySupply(api);
console.log('Installed unitary Jordan polynomials, orbit conditions and class sizes passed');
