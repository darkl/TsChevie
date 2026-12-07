import assert from 'node:assert/strict';
import * as api from 'tschevie';
import * as rootdata from 'tschevie/rootdata';
import { verifyTwistingsFixtures } from '../../test/fixtures/verify-twistings.ts';

assert.equal(rootdata.twistings, api.twistings);
verifyTwistingsFixtures(api);
console.log('Installed exact rational reflection-subcoset forms and rootdata imports passed');
