import { readFixture } from '../../test/fixtures/FixtureIO.ts';

import * as api from 'tschevie';
import {
  verifyTrialityCase,
  verifyTrialityControls,
  verifyTrialityInventory,
  verifyTrialityLiterature,
} from '../../test/fixtures/verify-triality-values.ts';

const triality = readFixture(
  'triality-values.json',
  new URL('../../test/fixtures/oracles/triality-values.json', import.meta.url),
);
verifyTrialityInventory(triality);
verifyTrialityControls(api, triality);
let trialityPolynomials = 0,
  trialityCoefficients = 0,
  trialityNumeric = 0;
for (const entry of triality.cases) {
  for (const kind of ['green', 'unipotent'] as const) {
    const counts = verifyTrialityCase(api, entry, kind);
    trialityPolynomials += counts.polynomials;
    trialityCoefficients += counts.coefficients;
    trialityNumeric += counts.numericEntries;
  }
}
const trialityClasses = api.unipotentClasses(api.rootdatum('3D4'), 2);
verifyTrialityLiterature(api.greenTable(trialityClasses), api.unipotentValues(trialityClasses));
console.log(
  'Installed triality values passed: ' +
    triality.cases.length +
    ' cases, ' +
    trialityPolynomials +
    ' polynomials, ' +
    trialityCoefficients +
    ' exact coefficients, ' +
    trialityNumeric +
    ' numeric entries; independent Spaltenstein checks passed',
);
