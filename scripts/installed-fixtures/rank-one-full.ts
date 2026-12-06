import { readFixture } from '../../test/fixtures/FixtureIO.ts';

import * as api from 'tschevie';
import {
  verifyRankOneCase,
  verifyRankOneInventory,
} from '../../test/fixtures/verify-rank-one-values.ts';

const rankOne = readFixture(
  'rank-one-values.json',
  new URL('../../test/fixtures/oracles/rank-one-values.json', import.meta.url),
);
verifyRankOneInventory(rankOne);
let rPolynomials = 0,
  rCoefficients = 0,
  rNumeric = 0;
for (const e of rankOne.cases) {
  for (const kind of ['green', 'unipotent'] as const) {
    const n = verifyRankOneCase(api, e, kind);
    rPolynomials += n.polynomials;
    rCoefficients += n.coefficients;
    rNumeric += n.numericEntries;
  }
}
console.log(
  'Installed rank-one values passed: ' +
    rankOne.cases.length +
    ' cases, ' +
    rPolynomials +
    ' polynomials, ' +
    rCoefficients +
    ' exact coefficients, ' +
    rNumeric +
    ' numeric entries',
);
