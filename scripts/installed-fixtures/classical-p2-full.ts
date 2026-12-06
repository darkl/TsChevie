import { readFixture } from '../../test/fixtures/FixtureIO.ts';

import * as api from 'tschevie';
import { verifySp4Two } from '../../test/fixtures/sp4-two.ts';
import { verifyClassicalP2Case } from '../../test/fixtures/verify-classical-p2-values.ts';

const p2 = readFixture(
  'classical-characteristic-two.json',
  new URL('../../test/fixtures/oracles/classical-characteristic-two.json', import.meta.url),
);
let p2Polynomials = 0,
  p2Coefficients = 0,
  p2Numeric = 0;
for (const e of p2.cases) {
  for (const kind of ['green', 'unipotent'] as const) {
    const n = verifyClassicalP2Case(api, e, kind);
    p2Polynomials += n.polynomials;
    p2Coefficients += n.coefficients;
    p2Numeric += n.numericEntries;
  }
}
verifySp4Two(api);
console.log(
  'Installed characteristic-two classical values passed: ' +
    p2.cases.length +
    ' cases, ' +
    p2Polynomials +
    ' polynomials, ' +
    p2Coefficients +
    ' exact coefficients, ' +
    p2Numeric +
    ' numeric entries; independent Sp4(2) action and characters passed',
);
