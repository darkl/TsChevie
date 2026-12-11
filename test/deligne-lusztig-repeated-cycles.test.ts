import { expect, it } from 'vitest';
import * as api from '../src/index.js';
import { repeatedCycleFixtures } from './fixtures/deligne-lusztig-repeated-cycles.ts';
import { verifyRepeatedCycleCase } from './fixtures/verify-deligne-lusztig-repeated-cycles.ts';

for (const form of ['sp', 'csp'] as const) {
  for (const fixture of repeatedCycleFixtures) {
    it(`${form}: ${fixture.name} has full exact coefficients and distinct theta arguments`, () => {
      const expression = verifyRepeatedCycleCase(api, fixture, form);
      expect(expression.terms.length).toBeGreaterThan(0);
    });
  }
}
