import { expect, it } from 'vitest';
import * as api from '../src/index.js';
import { so5ContributionFixtures } from './fixtures/deligne-lusztig-contributions.ts';
import {
  so5ContributionInput,
  verifySO5ContributionCase,
} from './fixtures/verify-deligne-lusztig-contributions.ts';

for (const q of [3, 5, 7, 9]) {
  for (const fixture of so5ContributionFixtures) {
    it(`SO5 q=${q} rational ${fixture.rationalIndex} ${fixture.label}: exact component contribution formula`, () => {
      verifySO5ContributionCase(api, fixture, q);
    });
  }
}

it('records the separate SO5 mixed-catalog component-action gap', () => {
  const { splitting } = so5ContributionInput(api, 3, 0);
  expect(() => api.mixedClasses(splitting, 0)).toThrow(/component action on multiple rational/);
});
