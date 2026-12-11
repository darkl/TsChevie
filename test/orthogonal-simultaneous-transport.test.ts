import { it } from 'vitest';
import * as api from '../src/index.js';
import {
  verifySimultaneousTransport,
  verifySimultaneousReturn,
} from './fixtures/verify-simultaneous-transport.ts';

for (const q of [3, 5]) {
  it(`SO8 F${q}: retains two relative orientations with distinct signed Green sums`, () => {
    verifySimultaneousTransport(api, q);
  });
}

it('composes the same orthogonal action with a degree-two return factor', () => {
  verifySimultaneousReturn(api);
}, 60_000);
