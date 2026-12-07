import assert from 'node:assert/strict';
import * as api from 'tschevie';
import * as hecke from 'tschevie/hecke';
import { verifyF4SchurFixtures } from '../../test/fixtures/verify-hecke-f4-schur.ts';

assert.equal(api.HeckeCharacterTable, hecke.HeckeCharacterTable);
assert.equal(api.schurElements, hecke.schurElements);
verifyF4SchurFixtures(api);
console.log('Installed labeled F4 Schur coefficients and canonical trace identities passed');
