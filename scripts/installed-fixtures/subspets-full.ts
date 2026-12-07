import assert from 'node:assert/strict';
import * as api from 'tschevie';
import * as rootdata from 'tschevie/rootdata';
import { verifySubspetsFixtures } from '../../test/fixtures/verify-subspets.ts';

assert.equal(rootdata.subspets, api.subspets);
assert.equal(rootdata.reflection_subcoset, api.subspets);
assert.equal(rootdata.RootDatumSubcoset, api.RootDatumSubcoset);
verifySubspetsFixtures(api);
console.log('Installed exact embedded reflection subcosets and public rootdata imports passed');
