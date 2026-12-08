import { it } from 'vitest';
import * as api from '../src/index.js';
import {
  deligneLusztigSpFixture,
  verifyDeligneLusztigSpCase,
  verifyExistingSymplecticGreen,
} from './fixtures/verify-deligne-lusztig-sp.ts';

const cases = deligneLusztigSpFixture().cases;
for (const c of cases) {
  it(`matches independent symbolic mixed Deligne-Lusztig flags: ${c.name}`, () => {
    verifyDeligneLusztigSpCase(api, c);
  });
}
for (const c of cases.filter(
  (entry) =>
    entry.fieldSize === 3 &&
    entry.coordinates.every((phase) => phase === '0') &&
    entry.componentIndex === 0,
)) {
  it(`checks the existing Green block against independent flag coefficients: ${c.name}`, () => {
    verifyExistingSymplecticGreen(api, c);
  });
}
