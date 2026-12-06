import { readFixture } from '../../test/fixtures/FixtureIO.ts';

import * as api from 'tschevie';
import {
  higherGreenFixture,
  verifyHigherCertificate,
  verifyHigherInventory,
} from '../../test/fixtures/verify-even-twisted-d-higher.ts';
import { verifyEvenTwistedDCase } from '../../test/fixtures/verify-even-twisted-d-values.ts';

const higherEvenD = readFixture(
  'even-twisted-d-higher.json',
  new URL('../../test/fixtures/oracles/even-twisted-d-higher.json', import.meta.url),
);
const higherEvenOriginalGreen = readFixture(
  'twisted-d-values.json',
  new URL('../../test/fixtures/oracles/twisted-d-values.json', import.meta.url),
);
verifyHigherInventory(higherEvenD, higherEvenOriginalGreen);
const higherEvenGreen = higherGreenFixture(higherEvenD, higherEvenOriginalGreen);
let higherChecks = 0,
  higherPolynomials = 0,
  higherCoefficients = 0;
for (const entry of higherEvenD.cases) {
  verifyHigherCertificate(entry);
  for (const control of entry.controls) {
    const counts = verifyEvenTwistedDCase(api, entry, higherEvenGreen, control);
    higherChecks++;
    higherPolynomials += counts.polynomials;
    higherCoefficients += counts.coefficients;
  }
}
console.log(
  'Installed rank-six/seven even twisted-D values passed: ' +
    higherChecks +
    ' isogenies, ' +
    higherPolynomials +
    ' polynomials, ' +
    higherCoefficients +
    ' exact coefficients; independent Hecke/Bruhat certificate passed',
);
