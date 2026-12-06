import { readFixture } from '../../test/fixtures/FixtureIO.ts';

import * as api from 'tschevie';
import {
  verifyHalfSpinInventory,
  verifyHalfSpinValueCase,
} from '../../test/fixtures/verify-half-spin-values.ts';

const halfSpinValues = readFixture(
  'half-spin-values.json',
  new URL('../../test/fixtures/oracles/half-spin-values.json', import.meta.url),
);
verifyHalfSpinInventory(halfSpinValues);
let halfSpinPolynomials = 0,
  halfSpinCoefficients = 0,
  halfSpinNumeric = 0;
for (const entry of halfSpinValues.cases) {
  for (const kind of ['green', 'unipotent'] as const) {
    const counts = verifyHalfSpinValueCase(api, entry, kind);
    halfSpinPolynomials += counts.polynomials;
    halfSpinCoefficients += counts.coefficients;
    halfSpinNumeric += counts.numericEntries;
  }
}
console.log(
  'Installed half-spin values passed: ' +
    halfSpinValues.cases.length +
    ' cases, ' +
    halfSpinPolynomials +
    ' polynomials, ' +
    halfSpinCoefficients +
    ' exact coefficients, ' +
    halfSpinNumeric +
    ' numeric entries; both column conventions, root transport and adjoint fusion passed',
);
