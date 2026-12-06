import { readFixture } from '../../test/fixtures/FixtureIO.ts';

import * as api from 'tschevie';
import {
  higherGreenFixture,
  verifyHigherCertificate,
  verifyHigherInventory,
} from '../../test/fixtures/verify-even-twisted-d-higher.ts';
import { verifyEvenTwistedDCase } from '../../test/fixtures/verify-even-twisted-d-values.ts';

const higherEvenOriginalGreen = readFixture(
  'twisted-d-values.json',
  new URL('../../test/fixtures/oracles/twisted-d-values.json', import.meta.url),
);
const rankEightD = readFixture(
  'even-twisted-d-rank-eight.json',
  new URL('../../test/fixtures/oracles/even-twisted-d-rank-eight.json', import.meta.url),
);
verifyHigherInventory(rankEightD, higherEvenOriginalGreen, {
  ranks: [8],
  greenRanks: [8],
  symbolRanks: [],
});
const rankEightGreen = higherGreenFixture(rankEightD, higherEvenOriginalGreen);
let rankEightChecks = 0,
  rankEightPolynomials = 0,
  rankEightCoefficients = 0;
for (const entry of rankEightD.cases) {
  verifyHigherCertificate(entry);
  for (const control of entry.controls) {
    const counts = verifyEvenTwistedDCase(api, entry, rankEightGreen, control);
    rankEightChecks++;
    rankEightPolynomials += counts.polynomials;
    rankEightCoefficients += counts.coefficients;
  }
}
console.log(
  'Installed rank-eight even twisted-D values passed: ' +
    rankEightChecks +
    ' isogenies, ' +
    rankEightPolynomials +
    ' polynomials, ' +
    rankEightCoefficients +
    ' exact coefficients; compact twenty-sign certificate passed',
);
