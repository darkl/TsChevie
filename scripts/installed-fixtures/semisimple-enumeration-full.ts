import assert from 'node:assert/strict';
import * as api from 'tschevie';
import * as rootdata from 'tschevie/rootdata';
import { verifySemisimpleEnumerationFixtures } from '../../test/fixtures/verify-semisimple-enumeration.ts';

assert.equal(api.semisimpleClasses, rootdata.semisimpleClasses);
assert.equal(api.SemisimpleClasses, rootdata.SemisimpleClasses);
verifySemisimpleEnumerationFixtures(api);
console.log(
  'Installed complete exact semisimple enumeration, spectral identities and rational labels passed',
);
