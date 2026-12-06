import { readFixture } from '../../test/fixtures/FixtureIO.ts';

import * as api from 'tschevie';
import {
  verifySpinBValueCase,
  verifySpinBValueInventory,
} from '../../test/fixtures/verify-spin-b-values.ts';

const spinBValues = readFixture(
  'spin-b-values.json',
  new URL('../../test/fixtures/oracles/spin-b-values.json', import.meta.url),
);
verifySpinBValueInventory(spinBValues);
let spinBPolynomials = 0,
  spinBCoefficients = 0,
  spinBNumeric = 0;
for (const entry of spinBValues.cases) {
  for (const kind of ['green', 'unipotent'] as const) {
    const counts = verifySpinBValueCase(api, entry, kind);
    spinBPolynomials += counts.polynomials;
    spinBCoefficients += counts.coefficients;
    spinBNumeric += counts.numericEntries;
  }
}
console.log(
  'Installed Spin B values passed: ' +
    spinBValues.cases.length +
    ' cases, ' +
    spinBPolynomials +
    ' polynomials, ' +
    spinBCoefficients +
    ' exact coefficients, ' +
    spinBNumeric +
    ' numeric entries; both column conventions, SO fusion and regular center checks passed',
);
