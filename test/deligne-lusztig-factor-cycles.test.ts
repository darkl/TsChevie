import { it } from 'vitest';
import * as api from '../src/index.js';
import {
  deligneLusztigCycleFixture,
  verifyDeligneLusztigCycleCase,
  verifyExistingCycleGreen,
} from './fixtures/verify-deligne-lusztig-cycles.ts';

for (const c of deligneLusztigCycleFixture().cases) {
  it(c.name + ': exact nonempty mixed value and all separate Green contributions', () => {
    verifyDeligneLusztigCycleCase(api, c);
  });
  if (c.character.every((v) => v === 0)) {
    it(
      c.name + ': existing exact Green coefficients are the independent quadratic-field control',
      () => {
        verifyExistingCycleGreen(api, c);
      },
    );
  }
}
