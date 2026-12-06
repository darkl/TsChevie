import { readFixture } from '../../test/fixtures/FixtureIO.ts';

import * as api from 'tschevie';
import {
  verifyTwistedDCase,
  verifyTwistedDInventory,
  verifyTwistedDLiterature,
} from '../../test/fixtures/verify-twisted-d-values.ts';

const td = readFixture(
  'twisted-d-values.json',
  new URL('../../test/fixtures/oracles/twisted-d-values.json', import.meta.url),
);
verifyTwistedDInventory(td);
let tdPolynomials = 0,
  tdCoefficients = 0,
  tdNumeric = 0;
for (const e of td.cases) {
  for (const kind of ['green', 'unipotent'] as const) {
    const n = verifyTwistedDCase(api, e, kind);
    tdPolynomials += n.polynomials;
    tdCoefficients += n.coefficients;
    tdNumeric += n.numericEntries;
  }
}
verifyTwistedDLiterature(api);
console.log(
  'Installed twisted-D values passed: ' +
    td.cases.length +
    ' cases, ' +
    tdPolynomials +
    ' polynomials, ' +
    tdCoefficients +
    ' exact coefficients, ' +
    tdNumeric +
    ' numeric entries',
);
