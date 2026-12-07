import assert from 'node:assert/strict';
import * as api from 'tschevie';
import * as rootdata from 'tschevie/rootdata';
import { verifySemisimpleFixtures } from '../../test/fixtures/verify-semisimple.ts';

assert.equal(api.ss, rootdata.ss);
assert.equal(api.orbit, rootdata.orbit);
assert.equal(api.weylTransporter, rootdata.weylTransporter);
assert.equal(api.centralizer, rootdata.centralizer);
assert.equal(api.SemisimpleElement, rootdata.SemisimpleElement);
assert.equal(api.SemisimpleCentralizer, rootdata.SemisimpleCentralizer);
verifySemisimpleFixtures(api);
const W = api.rootdatum('sl', 3);
const s = api.ss(W, [new api.Rational(1, 3), new api.Rational(1, 3)]);
assert.deepEqual(api.weylTransporter(W, s, s.act([0]), { maximumElements: 2 }), [0]);
console.log('All exact semisimple points, Weyl transporters and centralizer components passed');
