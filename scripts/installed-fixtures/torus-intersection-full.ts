import assert from 'node:assert/strict';
import * as api from 'tschevie';
import * as rootdata from 'tschevie/rootdata';
import { verifyTorusIntersectionFixtures } from '../../test/fixtures/verify-torus-intersection.ts';

assert.equal(api.semisimpleTorusIntersection, rootdata.semisimpleTorusIntersection);
assert.equal(api.SemisimpleTorusIntersection, rootdata.SemisimpleTorusIntersection);
verifyTorusIntersectionFixtures(api);
console.log(
  'Installed exact torus intersections passed: 30 cases, 31 points, 47 individual component transports',
);
