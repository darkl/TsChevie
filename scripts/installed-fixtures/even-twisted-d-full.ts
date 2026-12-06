import { readFixture } from '../../test/fixtures/FixtureIO.ts';

import * as api from 'tschevie';
import {
  verifyEvenTwistedDCase,
  verifyEvenTwistedDInventory,
} from '../../test/fixtures/verify-even-twisted-d-values.ts';

const td = readFixture(
  'twisted-d-values.json',
  new URL('../../test/fixtures/oracles/twisted-d-values.json', import.meta.url),
);
const evenTd = readFixture(
  'even-twisted-d-values.json',
  new URL('../../test/fixtures/oracles/even-twisted-d-values.json', import.meta.url),
);
verifyEvenTwistedDInventory(evenTd, td);
let etdCases = 0,
  etdPolynomials = 0,
  etdCoefficients = 0,
  etdNumeric = 0;
for (const entry of evenTd.cases) {
  for (const control of entry.controls) {
    const counts = verifyEvenTwistedDCase(api, entry, td, control);
    etdCases++;
    etdPolynomials += counts.polynomials;
    etdCoefficients += counts.coefficients;
    etdNumeric += counts.numericEntries;
  }
}
console.log(
  'Installed independently reconstructed even twisted-D values passed: ' +
    etdCases +
    ' isogeny cases, ' +
    etdPolynomials +
    ' polynomials, ' +
    etdCoefficients +
    ' exact coefficients, ' +
    etdNumeric +
    ' numeric entries; full ordinary and nonuniform recomposition passed',
);
