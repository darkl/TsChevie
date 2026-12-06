import { readFixture } from '../../test/fixtures/FixtureIO.ts';

import * as api from 'tschevie';
import {
  verifySplitSOCase,
  verifySplitSOInventory,
  verifySplitSOLiterature,
} from '../../test/fixtures/verify-split-so-values.ts';

const splitSO = readFixture(
  'split-so-values.json',
  new URL('../../test/fixtures/oracles/split-so-values.json', import.meta.url),
);
verifySplitSOInventory(api, splitSO);
let soPolynomials = 0,
  soCoefficients = 0,
  soNumeric = 0;
for (const entry of splitSO.cases) {
  for (const kind of ['green', 'unipotent'] as const) {
    const counts = verifySplitSOCase(api, entry, kind);
    soPolynomials += counts.polynomials;
    soCoefficients += counts.coefficients;
    soNumeric += counts.numericEntries;
  }
}
verifySplitSOLiterature(api);
console.log(
  'Installed split SO values passed: ' +
    splitSO.cases.length +
    ' cases, ' +
    soPolynomials +
    ' polynomials, ' +
    soCoefficients +
    ' exact coefficients, ' +
    soNumeric +
    ' numeric entries; both column bases, adjoint fusion and independent class-size/Green norms passed',
);
