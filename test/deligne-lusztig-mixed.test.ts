import { it } from 'vitest';
import * as api from '../src/index.js';
import {
  deligneLusztigMixedFixture,
  verifyDeligneLusztigMixedCase,
} from './fixtures/verify-deligne-lusztig-mixed.ts';

for (const c of deligneLusztigMixedFixture().cases) {
  it(`exact mixed Deligne--Lusztig value: ${c.name}`, () => {
    verifyDeligneLusztigMixedCase(api, c);
  });
}
