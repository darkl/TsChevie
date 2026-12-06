import { readFixture } from '../../test/fixtures/FixtureIO.ts';

import * as api from 'tschevie';
import {
  verifyUnitaryCase,
  verifyUnitaryInventory,
} from '../../test/fixtures/verify-unitary-values.ts';

const unitary = readFixture(
  'unitary-values.json',
  new URL('../../test/fixtures/oracles/unitary-values.json', import.meta.url),
);
verifyUnitaryInventory(unitary);
let uPolynomials = 0,
  uCoefficients = 0,
  uNumeric = 0;
for (const e of unitary.cases) {
  for (const kind of ['green', 'unipotent'] as const) {
    const n = verifyUnitaryCase(api, e, kind);
    uPolynomials += n.polynomials;
    uCoefficients += n.coefficients;
    uNumeric += n.numericEntries;
  }
}
console.log(
  'Installed unitary values passed: ' +
    unitary.cases.length +
    ' cases, ' +
    uPolynomials +
    ' polynomials, ' +
    uCoefficients +
    ' exact coefficients, ' +
    uNumeric +
    ' numeric entries',
);
