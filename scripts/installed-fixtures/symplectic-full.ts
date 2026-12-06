import { readFixture } from '../../test/fixtures/FixtureIO.ts';

import * as api from 'tschevie';
import {
  verifySymplecticCase,
  verifySymplecticInventory,
} from '../../test/fixtures/verify-symplectic-values.ts';

const symplectic = readFixture(
  'classical-sp.json',
  new URL('../../test/fixtures/oracles/classical-sp.json', import.meta.url),
);
verifySymplecticInventory(symplectic);
let spPolynomials = 0,
  spCoefficients = 0,
  spNumeric = 0;
for (const e of symplectic.cases) {
  for (const kind of ['green', 'unipotent'] as const) {
    const n = verifySymplecticCase(api, e, kind);
    spPolynomials += n.polynomials;
    spCoefficients += n.coefficients;
    spNumeric += n.numericEntries;
  }
}
console.log(
  'Installed symplectic values passed: ' +
    symplectic.cases.length +
    ' cases, ' +
    spPolynomials +
    ' polynomials, ' +
    spCoefficients +
    ' exact coefficients, ' +
    spNumeric +
    ' numeric entries',
);
