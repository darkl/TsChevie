import { readFixture } from '../../test/fixtures/FixtureIO.ts';

import * as api from 'tschevie';
import {
  verifySpinComponent,
  verifySpinValueCase,
  verifySpinValueInventory,
} from '../../test/fixtures/verify-spin-values.ts';

const spinValues = readFixture(
  'spin-values.json',
  new URL('../../test/fixtures/oracles/spin-values.json', import.meta.url),
);
verifySpinValueInventory(spinValues);
for (const component of spinValues.componentCases) {
  verifySpinComponent(api, component);
}
let spinValuePolynomials = 0,
  spinValueCoefficients = 0,
  spinValueNumeric = 0;
for (const entry of spinValues.cases) {
  for (const kind of ['green', 'unipotent'] as const) {
    const counts = verifySpinValueCase(api, entry, kind);
    spinValuePolynomials += counts.polynomials;
    spinValueCoefficients += counts.coefficients;
    spinValueNumeric += counts.numericEntries;
  }
}
console.log(
  'Installed Spin D values passed: ' +
    spinValues.cases.length +
    ' cases, ' +
    spinValuePolynomials +
    ' polynomials, ' +
    spinValueCoefficients +
    ' exact coefficients, ' +
    spinValueNumeric +
    ' numeric entries; center descent, component inversion and adjoint fusion passed',
);
