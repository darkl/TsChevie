import { readFixture } from '../../test/fixtures/FixtureIO.ts';

import * as api from 'tschevie';
import {
  verifyClassicalP2Case,
  verifyClassicalP2Inventory,
} from '../../test/fixtures/verify-classical-p2-values.ts';
import { verifyDEightP2Inventory } from '../../test/fixtures/verify-d-eight-p2.ts';

const p2 = readFixture(
  'classical-characteristic-two.json',
  new URL('../../test/fixtures/oracles/classical-characteristic-two.json', import.meta.url),
);
verifyClassicalP2Inventory(p2);
const d8p2 = readFixture(
  'classical-d-eight-p2.json',
  new URL('../../test/fixtures/oracles/classical-d-eight-p2.json', import.meta.url),
);
verifyDEightP2Inventory(d8p2, p2);
let d8Polynomials = 0,
  d8Coefficients = 0,
  d8Numeric = 0;
for (const entry of d8p2.cases) {
  for (const kind of ['green', 'unipotent'] as const) {
    const counts = verifyClassicalP2Case(api, entry, kind);
    d8Polynomials += counts.polynomials;
    d8Coefficients += counts.coefficients;
    d8Numeric += counts.numericEntries;
  }
}
console.log(
  'Installed split D8 characteristic-two fixtures passed: ' +
    d8p2.cases.length +
    ' forms, ' +
    d8Polynomials +
    ' polynomials, ' +
    d8Coefficients +
    ' exact coefficients, ' +
    d8Numeric +
    ' numeric entries; full D6 control and source promotion patch pinned',
);
