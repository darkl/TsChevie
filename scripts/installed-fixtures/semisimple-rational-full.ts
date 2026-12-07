import assert from 'node:assert/strict';
import * as api from 'tschevie';
import * as rootdata from 'tschevie/rootdata';
import {
  verifyPgl3RationalFixtures,
  verifySemisimpleRationalFixtures,
} from '../../test/fixtures/verify-semisimple-rational.ts';

assert.equal(api.rationalSemisimpleClasses, rootdata.rationalSemisimpleClasses);
assert.equal(api.RationalSemisimpleClasses, rootdata.RationalSemisimpleClasses);
verifyPgl3RationalFixtures(api);
verifySemisimpleRationalFixtures(api);
console.log(
  'Installed exact rational semisimple classes, component actions and centralizer Frobenius passed',
);
