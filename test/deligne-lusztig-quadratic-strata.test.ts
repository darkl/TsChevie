import { it } from 'vitest';
import * as api from '../src/index.js';
import { quadraticStratumCases } from './fixtures/deligne-lusztig-quadratic-strata.ts';
import { verifyQuadraticStratumCase } from './fixtures/verify-deligne-lusztig-quadratic-strata.ts';

for (const c of quadraticStratumCases) {
  it(`constructs the complete exact quadratic stratum: ${c.name}`, () => {
    verifyQuadraticStratumCase(api, c);
  });
}
