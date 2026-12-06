import { fixtureFiles } from '../test/fixtures/verify.mjs';
import { runInstalledFixtureBatches } from './fixture-consumer.mjs';

// Each consumer imports the installed package and the copied oracle helpers.
const imports = `
import * as api from 'tschevie';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { verifyEllipticComparison } from './fixtures/verify-elliptic-comparison.mjs';
import { verifyFixtureCase, verifyFixtureInventory } from './fixtures/verify.mjs';
import { verifyClassCase, verifyClassInventory } from './fixtures/verify-classes.mjs';
import {
  verifyClassicalMetadataCase,
  verifyClassicalMetadataInventory,
} from './fixtures/verify-classical-metadata.mjs';
import { verifyOrthogonalCase, verifyOrthogonalInventory } from './fixtures/verify-orthogonal.mjs';
import { verifySpinCase, verifySpinInventory } from './fixtures/verify-spin.mjs';
import {
  verifySpinValueInventory,
  verifySpinValueCase,
  verifySpinComponent,
} from './fixtures/verify-spin-values.mjs';
import {
  verifySymplecticCase,
  verifySymplecticInventory,
} from './fixtures/verify-symplectic-values.mjs';
import { verifyRankOneInventory, verifyRankOneCase } from './fixtures/verify-rank-one-values.mjs';
import { verifyUnitaryInventory, verifyUnitaryCase } from './fixtures/verify-unitary-values.mjs';
import {
  verifyClassicalP2Inventory,
  verifyClassicalP2Case,
} from './fixtures/verify-classical-p2-values.mjs';
import { verifySp4Two } from './fixtures/sp4-two.mjs';
import {
  verifyTwistedDInventory,
  verifyTwistedDCase,
  verifyTwistedDLiterature,
} from './fixtures/verify-twisted-d-values.mjs';
import {
  verifyTrialityInventory,
  verifyTrialityCase,
  verifyTrialityLiterature,
  verifyTrialityControls,
} from './fixtures/verify-triality-values.mjs';
import {
  verifySpinBValueInventory,
  verifySpinBValueCase,
} from './fixtures/verify-spin-b-values.mjs';
import {
  verifyHalfSpinInventory,
  verifyHalfSpinValueCase,
} from './fixtures/verify-half-spin-values.mjs';
import {
  verifySplitSOInventory,
  verifySplitSOCase,
  verifySplitSOLiterature,
} from './fixtures/verify-split-so-values.mjs';
import {
  verifyHigherInventory,
  verifyHigherCertificate,
  higherGreenFixture,
} from './fixtures/verify-even-twisted-d-higher.mjs';
import {
  verifyEvenTwistedDInventory,
  verifyEvenTwistedDCase,
} from './fixtures/verify-even-twisted-d-values.mjs';
import { verifyDEightP2Inventory } from './fixtures/verify-d-eight-p2.mjs';
import {
  verifySpinDescentCase,
  verifySpinDescentInventory,
} from './fixtures/verify-spin-descent.mjs';
import {verifyGSpinFixtures,verifySpinTorusFixtures} from './fixtures/verify-gspin-values.mjs';
import {verifyTrialityCharacterFixtures} from './fixtures/verify-triality-characters.mjs';
import {verifyTwistedDCharacterFixtures} from './fixtures/verify-twisted-d-characters.mjs';
import {verifyDCharacterFixtures} from './fixtures/verify-d-characters.mjs';
import {verifyBCCharacterFixtures} from './fixtures/verify-bc-characters.mjs';
import {verifyUnitaryCharacterFixtures} from './fixtures/verify-unitary-characters.mjs';
import {verifySplitTypeAFixtures} from './fixtures/verify-split-a-values.mjs';
import {
  verifyCharacterCase,
  verifyCharacterInventory,
} from './fixtures/verify-unipotent-characters.mjs';
`;

const checks = [
  {
    name: 'lusztig-twisted-d',
    source: `import * as twistedDLusztigAPI from 'tschevie';
import { verifyTwistedDLusztigFixtures } from './fixtures/verify-lusztig-twisted-d.mjs';
console.log('Installed exact order-two D Lusztig maps passed: ' + JSON.stringify(verifyTwistedDLusztigFixtures(twistedDLusztigAPI)));`,
  },
  {
    name: 'harish-chandra-twisted-d',
    source: `import * as twistedDHCAPI from 'tschevie';
import { verifyTwistedDHCFixtures } from './fixtures/verify-harish-chandra-twisted-d.mjs';
console.log('Installed exact order-two D HC maps passed: ' + JSON.stringify(verifyTwistedDHCFixtures(twistedDHCAPI)));`,
  },
  {
    name: 'lusztig-triality',
    source: `import * as trialityLusztigAPI from 'tschevie';
import { verifyTrialityLusztigFixtures } from './fixtures/verify-lusztig-triality.mjs';
console.log('Installed exact triality Lusztig maps passed: ' + JSON.stringify(verifyTrialityLusztigFixtures(trialityLusztigAPI)));
import { verifyTrialityA2LusztigFixtures } from './fixtures/verify-lusztig-triality-a2.mjs';
console.log('Installed exact triality A2 Lusztig maps passed: ' + JSON.stringify(verifyTrialityA2LusztigFixtures(trialityLusztigAPI)));`,
  },
  {
    name: 'harish-chandra-triality',
    source: `import * as trialityHCAPI from 'tschevie';
import { verifyTrialityHCFixtures } from './fixtures/verify-harish-chandra-triality.mjs';
console.log('Installed exact triality HC maps passed: ' + JSON.stringify(verifyTrialityHCFixtures(trialityHCAPI)));`,
  },
  {
    name: 'lusztig-d',
    source: `import * as dLusztigAPI from 'tschevie';
import { verifyDLusztigFixtures } from './fixtures/verify-lusztig-d.mjs';
console.log('Installed exact D Lusztig maps passed: ' + JSON.stringify(verifyDLusztigFixtures(dLusztigAPI)));`,
  },
  {
    name: 'harish-chandra-d',
    source: `import * as dHcAPI from 'tschevie';
import { verifyDHarishChandraFixtures } from './fixtures/verify-harish-chandra-d.mjs';
console.log('Installed exact D HC maps passed: ' + JSON.stringify(verifyDHarishChandraFixtures(dHcAPI)));`,
  },
  {
    name: 'lusztig-bc',
    source: `import * as bcLusztigAPI from 'tschevie';
import { verifyBCLusztigFixtures } from './fixtures/verify-lusztig-bc.mjs';
console.log('Installed exact B/C Lusztig maps passed: ' + JSON.stringify(verifyBCLusztigFixtures(bcLusztigAPI)));`,
  },
  {
    name: 'harish-chandra-bc',
    source: `import * as bcHcAPI from 'tschevie';
import { verifyBCHarishChandraFixtures } from './fixtures/verify-harish-chandra-bc.mjs';
console.log('Installed exact B/C HC maps passed: ' + JSON.stringify(verifyBCHarishChandraFixtures(bcHcAPI)));`,
  },
  {
    name: 'unitary-levi',
    source: `import * as unitaryLeviAPI from 'tschevie';
import { verifyUnitaryLeviFixtures } from './fixtures/verify-unitary-levi.mjs';
console.log('Installed exact unitary Levi maps passed: ' + JSON.stringify(verifyUnitaryLeviFixtures(unitaryLeviAPI)));`,
  },
  {
    name: 'lusztig-a',
    source: `import * as lusztigAPI from 'tschevie';
import { verifyLusztigFixtures } from './fixtures/verify-lusztig-a.mjs';
console.log('Installed exact Lusztig maps passed: ' + JSON.stringify(verifyLusztigFixtures(lusztigAPI)));`,
  },
  {
    name: 'harish-chandra-a',
    source: `import * as hcAPI from 'tschevie';
import { verifyHarishChandraFixtures } from './fixtures/verify-harish-chandra-a.mjs';
console.log('Installed exact Harish-Chandra maps passed: ' + JSON.stringify(verifyHarishChandraFixtures(hcAPI)));`,
  },
  {
    name: 'products',
    source: `import * as productAPI from 'tschevie';
import { verifyProductFixtures } from './fixtures/verify-products.mjs';
console.log('Installed exact direct products passed: ' + JSON.stringify(verifyProductFixtures(productAPI)));`,
  },
  {
    name: 'ree-f4-values',
    source: `import * as reeValueAPI from 'tschevie';
import { verifyReeValueFixtures } from './fixtures/verify-ree-f4-values.mjs';
console.log('Installed Ree actual values passed: ' + JSON.stringify(verifyReeValueFixtures(reeValueAPI)));`,
  },
  {
    name: 'ree-f4-characters',
    source: `import * as reeCharacterAPI from 'tschevie';
import { verifyReeCharacterFixtures } from './fixtures/verify-ree-f4-characters.mjs';
console.log('Installed standalone Ree characters passed: ' + JSON.stringify(verifyReeCharacterFixtures(reeCharacterAPI)));`,
  },
  {
    name: 'ree-f4-icc',
    source: `import * as reeICCAPI from 'tschevie';
import { verifyReeICCFixtures } from './fixtures/verify-ree-f4-icc.mjs';
console.log('Installed Ree ICC and generalized Green passed: ' + JSON.stringify(verifyReeICCFixtures(reeICCAPI)));`,
  },
  {
    name: 'ree-f4-green',
    source: `import * as reeGreenAPI from 'tschevie';
import { verifyReeGreenFixtures } from './fixtures/verify-ree-f4-green.mjs';
console.log('Installed Ree F4 Springer and ordinary Green passed: ' + JSON.stringify(verifyReeGreenFixtures(reeGreenAPI)));`,
  },
  {
    name: 'ree-f4-classes',
    source: `import * as reeAPI from 'tschevie';
import { verifyReeF4Fixtures } from './fixtures/verify-ree-f4-classes.mjs';
console.log('Installed Ree F4 class metadata passed: ' + JSON.stringify(verifyReeF4Fixtures(reeAPI)));`,
  },
  {
    name: 'f4-bad-values',
    source: `import * as f4ValueAPI from 'tschevie';
import { verifyF4BadValueFixtures } from './fixtures/verify-f4-bad-values.mjs';
console.log('Installed bad-characteristic F4 actual values passed: ' + JSON.stringify(verifyF4BadValueFixtures(f4ValueAPI)));`,
  },
  {
    name: 'f4-unipotent',
    source: `import * as f4API from 'tschevie';
import { verifyF4UnipotentFixtures } from './fixtures/verify-f4-unipotent.mjs';
console.log('Installed F4 character records and actual values passed: ' + JSON.stringify(verifyF4UnipotentFixtures(f4API)));`,
  },
  {
    name: 'f4-bad-class-metadata',
    source: `import * as f4BadAPI from 'tschevie';
import { verifyF4BadClassFixtures } from './fixtures/verify-f4-bad-class-metadata.mjs';
console.log('Installed bad-characteristic F4 class metadata passed: ' + JSON.stringify(verifyF4BadClassFixtures(f4BadAPI)));`,
  },
  {
    name: 'f4-bad-green-icc',
    source: `import * as f4BadGreenAPI from 'tschevie';
import { verifyF4BadGreenICCFixtures } from './fixtures/verify-f4-bad-green-icc.mjs';
console.log('Installed bad-characteristic F4 Green and ICC passed: ' + JSON.stringify(verifyF4BadGreenICCFixtures(f4BadGreenAPI)));`,
  },
  {
    name: 'f4-green-icc',
    source: `import * as f4GreenAPI from 'tschevie';
import { verifyF4GreenICCFixtures } from './fixtures/verify-f4-green-icc.mjs';
console.log('Installed F4 Green and ICC passed: ' + JSON.stringify(verifyF4GreenICCFixtures(f4GreenAPI)));`,
  },
  {
    name: 'f4-class-metadata',
    source: `import * as f4ClassAPI from 'tschevie';
import { verifyF4ClassFixtures } from './fixtures/verify-f4-class-metadata.mjs';
console.log('Installed F4 class metadata passed: ' + JSON.stringify(verifyF4ClassFixtures(f4ClassAPI)));`,
  },
  {
    name: 'spin-d-class-metadata',
    source: `import * as spinDClassAPI from 'tschevie';
import { verifySpinDClassFixtures } from './fixtures/verify-spin-d-class-metadata.mjs';
console.log('Installed Spin D class metadata passed: ' + JSON.stringify(verifySpinDClassFixtures(spinDClassAPI)));`,
  },
  {
    name: 'spin-b-class-metadata',
    source: `import * as spinClassAPI from 'tschevie';
import { verifySpinBClassFixtures } from './fixtures/verify-spin-b-class-metadata.mjs';
console.log('Installed Spin B class metadata passed: ' + JSON.stringify(verifySpinBClassFixtures(spinClassAPI)));`,
  },
  {
    name: 'unitary-class-metadata',
    source: `import * as unitaryClassAPI from 'tschevie';
import { verifyUnitaryClassFixtures } from './fixtures/verify-unitary-class-metadata.mjs';
console.log('Installed unitary class metadata passed: ' + JSON.stringify(verifyUnitaryClassFixtures(unitaryClassAPI)));`,
  },
  {
    name: 'a-class-metadata',
    source: `import * as aClassAPI from 'tschevie';
import { verifyAClassFixtures } from './fixtures/verify-a-class-metadata.mjs';
console.log('Installed split A class metadata passed: ' + JSON.stringify(verifyAClassFixtures(aClassAPI)));`,
  },
  {
    name: 'icc-half-spin-twisted',
    source: `import { verifyICCHalfSpinTwistedFixtures } from './fixtures/verify-icc-half-spin-twisted.mjs';
console.log('Installed kernel-preserving half-spin ICC passed: ' + JSON.stringify(verifyICCHalfSpinTwistedFixtures(api)));`,
  },
  {
    name: 'icc-triality',
    source: `import { verifyICCTrialityFixtures } from './fixtures/verify-icc-triality.mjs';
console.log('Installed triality ICC passed: ' + JSON.stringify(verifyICCTrialityFixtures(api)));`,
  },
  {
    name: 'icc-twisted-d',
    source: `import { verifyICCTwistedDFixtures } from './fixtures/verify-icc-twisted-d.mjs';
console.log('Installed order-two D ICC passed: ' + JSON.stringify(verifyICCTwistedDFixtures(api)));`,
  },
  {
    name: 'icc-d',
    source: `import { verifyICCDFixtures } from './fixtures/verify-icc-d.mjs';
console.log('Installed split D ICC passed: ' + JSON.stringify(verifyICCDFixtures(api)));`,
  },
  {
    name: 'icc-bc',
    source: `import { verifyICCBCFixtures } from './fixtures/verify-icc-bc.mjs';
console.log('Installed split B/C ICC passed: ' + JSON.stringify(verifyICCBCFixtures(api)));`,
  },
  {
    name: 'icc-unitary',
    source: `import { verifyICCUnitaryFixtures } from './fixtures/verify-icc-unitary.mjs';
console.log('Installed unitary ICC passed: ' + JSON.stringify(verifyICCUnitaryFixtures(api)));`,
  },
  {
    name: 'icc-split-a-center',
    source: `import { verifyICCCenterFixtures } from './fixtures/verify-icc-split-a-center.mjs';
console.log('Installed split A central-series ICC passed: ' + JSON.stringify(verifyICCCenterFixtures(api)));`,
  },
  {
    name: 'icc-a',
    source: `import { verifyICCAFixtures } from './fixtures/verify-icc-a.mjs';
console.log('Installed split A ICC passed: ' + JSON.stringify(verifyICCAFixtures(api)));`,
  },
  {
    name: 'triality-characters',
    source: `console.log('Installed triality characters passed: ' + JSON.stringify(verifyTrialityCharacterFixtures(api)));`,
  },
  {
    name: 'twisted-d-characters',
    source: `console.log('Installed order-two D characters passed: ' + JSON.stringify(verifyTwistedDCharacterFixtures(api)));`,
  },
  {
    name: 'd-characters',
    source: `console.log('Installed split D characters passed: ' + JSON.stringify(verifyDCharacterFixtures(api)));`,
  },
  {
    name: 'bc-characters',
    source: `console.log('Installed split B/C characters passed: ' + JSON.stringify(verifyBCCharacterFixtures(api)));`,
  },
  {
    name: 'unitary-characters',
    source: `console.log('Installed unitary characters passed: ' + JSON.stringify(verifyUnitaryCharacterFixtures(api)));`,
  },
  {
    name: 'split-a-center-values',
    source: `console.log('Installed split type A exact values passed: ' + JSON.stringify(verifySplitTypeAFixtures(api)));`,
  },
  {
    name: 'gspin-values',
    source: `console.log('Installed GSpin exact values passed: ' + JSON.stringify(verifyGSpinFixtures(api)));`,
  },
  {
    name: 'spin-torus-values',
    source: `console.log('Installed Spin torus exact values passed: ' + JSON.stringify(verifySpinTorusFixtures(api)));`,
  },
  {
    name: 'elliptic-comparison',
    source: `
const elliptic = JSON.parse(
  readFileSync(new URL('./fixtures/oracles/twisted-d-elliptic.json', import.meta.url), 'utf8'),
);
for (const entry of elliptic.cases) {
  verifyEllipticComparison(entry);
  const classes = api.unipotentClasses(
    api.rootdatum(entry.family, entry.dimension),
    entry.characteristic,
  );
  assert.deepEqual(classes.rationalClasses, entry.rationalClasses);
  assert.equal(classes.rationalClassNames[entry.regularAnchor.positiveColumn], '[16]2(11)');
}
console.log('Installed elliptic comparison certificate and public rational-class labels passed');
`,
  },
  {
    name: 'split-so',
    source: `
const splitSO = JSON.parse(
  readFileSync(new URL('./fixtures/oracles/split-so-values.json', import.meta.url), 'utf8'),
);
verifySplitSOInventory(api, splitSO);
let soPolynomials = 0,
  soCoefficients = 0,
  soNumeric = 0;
for (const entry of splitSO.cases) {
  for (const kind of ['green', 'unipotent']) {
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
`,
  },
  {
    name: 'even-twisted-d-higher',
    source: `
const higherEvenD = JSON.parse(
  readFileSync(new URL('./fixtures/oracles/even-twisted-d-higher.json', import.meta.url), 'utf8'),
);
const higherEvenOriginalGreen = JSON.parse(
  readFileSync(new URL('./fixtures/oracles/twisted-d-values.json', import.meta.url), 'utf8'),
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
`,
  },
  {
    name: 'even-twisted-d-rank-eight',
    source: `
const higherEvenOriginalGreen = JSON.parse(
  readFileSync(new URL('./fixtures/oracles/twisted-d-values.json', import.meta.url), 'utf8'),
);
const rankEightD = JSON.parse(
  readFileSync(
    new URL('./fixtures/oracles/even-twisted-d-rank-eight.json', import.meta.url),
    'utf8',
  ),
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
`,
  },
  {
    name: 'half-spin',
    source: `
const halfSpinValues = JSON.parse(
  readFileSync(new URL('./fixtures/oracles/half-spin-values.json', import.meta.url), 'utf8'),
);
verifyHalfSpinInventory(halfSpinValues);
let halfSpinPolynomials = 0,
  halfSpinCoefficients = 0,
  halfSpinNumeric = 0;
for (const entry of halfSpinValues.cases) {
  for (const kind of ['green', 'unipotent']) {
    const counts = verifyHalfSpinValueCase(api, entry, kind);
    halfSpinPolynomials += counts.polynomials;
    halfSpinCoefficients += counts.coefficients;
    halfSpinNumeric += counts.numericEntries;
  }
}
console.log(
  'Installed half-spin values passed: ' +
    halfSpinValues.cases.length +
    ' cases, ' +
    halfSpinPolynomials +
    ' polynomials, ' +
    halfSpinCoefficients +
    ' exact coefficients, ' +
    halfSpinNumeric +
    ' numeric entries; both column conventions, root transport and adjoint fusion passed',
);
`,
  },
  {
    name: 'spin-b',
    source: `
const spinBValues = JSON.parse(
  readFileSync(new URL('./fixtures/oracles/spin-b-values.json', import.meta.url), 'utf8'),
);
verifySpinBValueInventory(spinBValues);
let spinBPolynomials = 0,
  spinBCoefficients = 0,
  spinBNumeric = 0;
for (const entry of spinBValues.cases) {
  for (const kind of ['green', 'unipotent']) {
    const counts = verifySpinBValueCase(api, entry, kind);
    spinBPolynomials += counts.polynomials;
    spinBCoefficients += counts.coefficients;
    spinBNumeric += counts.numericEntries;
  }
}
console.log(
  'Installed Spin B values passed: ' +
    spinBValues.cases.length +
    ' cases, ' +
    spinBPolynomials +
    ' polynomials, ' +
    spinBCoefficients +
    ' exact coefficients, ' +
    spinBNumeric +
    ' numeric entries; both column conventions, SO fusion and regular center checks passed',
);
`,
  },
  {
    name: 'spin-d',
    source: `
const spinValues = JSON.parse(
  readFileSync(new URL('./fixtures/oracles/spin-values.json', import.meta.url), 'utf8'),
);
verifySpinValueInventory(spinValues);
for (const component of spinValues.componentCases) {
  verifySpinComponent(api, component);
}
let spinValuePolynomials = 0,
  spinValueCoefficients = 0,
  spinValueNumeric = 0;
for (const entry of spinValues.cases) {
  for (const kind of ['green', 'unipotent']) {
    const counts = verifySpinValueCase(api, entry, kind);
    spinValuePolynomials += counts.polynomials;
    spinValueCoefficients += counts.coefficients;
    spinValueNumeric += counts.numericEntries;
  }
}
console.log(
  'Installed Spin D values passed: ' +
    spinValues.cases.length +
    ' cases, ' +
    spinValuePolynomials +
    ' polynomials, ' +
    spinValueCoefficients +
    ' exact coefficients, ' +
    spinValueNumeric +
    ' numeric entries; center descent, component inversion and adjoint fusion passed',
);
`,
  },
  {
    name: 'triality',
    source: `
const triality = JSON.parse(
  readFileSync(new URL('./fixtures/oracles/triality-values.json', import.meta.url), 'utf8'),
);
verifyTrialityInventory(triality);
verifyTrialityControls(api, triality);
let trialityPolynomials = 0,
  trialityCoefficients = 0,
  trialityNumeric = 0;
for (const entry of triality.cases) {
  for (const kind of ['green', 'unipotent']) {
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
`,
  },
  {
    name: 'twisted-d',
    source: `
const td = JSON.parse(
  readFileSync(new URL('./fixtures/oracles/twisted-d-values.json', import.meta.url), 'utf8'),
);
verifyTwistedDInventory(td);
let tdPolynomials = 0,
  tdCoefficients = 0,
  tdNumeric = 0;
for (const e of td.cases) {
  for (const kind of ['green', 'unipotent']) {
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
`,
  },
  {
    name: 'even-twisted-d',
    source: `
const td = JSON.parse(
  readFileSync(new URL('./fixtures/oracles/twisted-d-values.json', import.meta.url), 'utf8'),
);
const evenTd = JSON.parse(
  readFileSync(new URL('./fixtures/oracles/even-twisted-d-values.json', import.meta.url), 'utf8'),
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
`,
  },
  {
    name: 'split-d-eight-p2',
    source: `
const p2 = JSON.parse(
  readFileSync(
    new URL('./fixtures/oracles/classical-characteristic-two.json', import.meta.url),
    'utf8',
  ),
);
verifyClassicalP2Inventory(p2);
const d8p2 = JSON.parse(
  readFileSync(new URL('./fixtures/oracles/classical-d-eight-p2.json', import.meta.url), 'utf8'),
);
verifyDEightP2Inventory(d8p2, p2);
let d8Polynomials = 0,
  d8Coefficients = 0,
  d8Numeric = 0;
for (const entry of d8p2.cases) {
  for (const kind of ['green', 'unipotent']) {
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
`,
  },
  {
    name: 'classical-p2',
    source: `
const p2 = JSON.parse(
  readFileSync(
    new URL('./fixtures/oracles/classical-characteristic-two.json', import.meta.url),
    'utf8',
  ),
);
let p2Polynomials = 0,
  p2Coefficients = 0,
  p2Numeric = 0;
for (const e of p2.cases) {
  for (const kind of ['green', 'unipotent']) {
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
`,
  },
  {
    name: 'unitary',
    source: `
const unitary = JSON.parse(
  readFileSync(new URL('./fixtures/oracles/unitary-values.json', import.meta.url), 'utf8'),
);
verifyUnitaryInventory(unitary);
let uPolynomials = 0,
  uCoefficients = 0,
  uNumeric = 0;
for (const e of unitary.cases) {
  for (const kind of ['green', 'unipotent']) {
    const n = verifyUnitaryCase(api, e, kind);
    uPolynomials += n.polynomials;
    uCoefficients += n.coefficients;
    uNumeric += n.numericEntries;
  }
}
console.log(
  'Installed unitary values passed: ' +
    unitary.cases.length +
    ' cases, ' +
    uPolynomials +
    ' polynomials, ' +
    uCoefficients +
    ' exact coefficients, ' +
    uNumeric +
    ' numeric entries',
);
`,
  },
  {
    name: 'rank-one',
    source: `
const rankOne = JSON.parse(
  readFileSync(new URL('./fixtures/oracles/rank-one-values.json', import.meta.url), 'utf8'),
);
verifyRankOneInventory(rankOne);
let rPolynomials = 0,
  rCoefficients = 0,
  rNumeric = 0;
for (const e of rankOne.cases) {
  for (const kind of ['green', 'unipotent']) {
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
`,
  },
  {
    name: 'symplectic',
    source: `
const symplectic = JSON.parse(
  readFileSync(new URL('./fixtures/oracles/classical-sp.json', import.meta.url), 'utf8'),
);
verifySymplecticInventory(symplectic);
let spPolynomials = 0,
  spCoefficients = 0,
  spNumeric = 0;
for (const e of symplectic.cases) {
  for (const kind of ['green', 'unipotent']) {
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
`,
  },
  {
    name: 'spin-descent',
    source: `
const descent = JSON.parse(
  readFileSync(new URL('./fixtures/oracles/spin-descent.json', import.meta.url), 'utf8'),
);
verifySpinDescentInventory(descent);
let dc = 0,
  dz = 0,
  dq = 0;
for (const e of descent.cases) {
  const n = verifySpinDescentCase(api, e);
  dc += n.classes;
  dz += n.centerContrasts;
  dq += n.countContrasts;
}
console.log(
  'Installed Spin descent passed: ' +
    descent.cases.length +
    ' cases, ' +
    dc +
    ' classes, ' +
    dz +
    ' center contrasts, ' +
    dq +
    ' rational-count contrasts',
);
`,
  },
  {
    name: 'unipotent-characters',
    source: `
const characters = JSON.parse(
  readFileSync(new URL('./fixtures/oracles/unipotent-characters-a.json', import.meta.url), 'utf8'),
);
verifyCharacterInventory(characters);
let uc = 0,
  up = 0,
  ut = 0;
for (const e of characters.cases) {
  const n = verifyCharacterCase(api, e);
  uc += n.characters;
  up += n.polynomials;
  ut += n.coefficients;
}
console.log(
  'Installed unipotent characters passed: ' +
    characters.cases.length +
    ' cases, ' +
    uc +
    ' characters, ' +
    up +
    ' polynomial comparisons, ' +
    ut +
    ' exact coefficient comparisons',
);
`,
  },
  {
    name: 'spin-metadata',
    source: `
const spin = JSON.parse(
  readFileSync(new URL('./fixtures/oracles/spin-class-records.json', import.meta.url), 'utf8'),
);
verifySpinInventory(spin);
let spinClasses = 0,
  spinCovers = 0;
for (const e of spin.cases) {
  const n = verifySpinCase(api, e);
  spinClasses += n.classes;
  spinCovers += n.covers;
}
console.log(
  'Installed geometric Spin metadata passed: ' +
    spin.cases.length +
    ' cases, ' +
    spinClasses +
    ' classes, ' +
    spinCovers +
    ' closure covers',
);
`,
  },
  {
    name: 'classes',
    source: `
const classes = JSON.parse(
  readFileSync(new URL('./fixtures/oracles/unipotent-classes.json', import.meta.url), 'utf8'),
);
verifyClassInventory(classes);
let classRecords = 0;
for (const e of classes.cases) {
  classRecords += verifyClassCase(api, e);
}
console.log(
  'Installed geometric classes passed: ' +
    classes.cases.length +
    ' cases, ' +
    classRecords +
    ' complete records',
);
`,
  },
  {
    name: 'classical-metadata',
    source: `
const metadata = JSON.parse(
  readFileSync(
    new URL('./fixtures/oracles/classical-class-metadata.json', import.meta.url),
    'utf8',
  ),
);
verifyClassicalMetadataInventory(metadata);
let records = 0,
  systems = 0,
  covers = 0;
for (const e of metadata.cases) {
  const n = verifyClassicalMetadataCase(api, e);
  records += n.classes;
  systems += n.localSystems;
  covers += n.covers;
}
console.log(
  'Installed classical metadata passed: ' +
    metadata.cases.length +
    ' cases, ' +
    records +
    ' classes, ' +
    systems +
    ' local systems, ' +
    covers +
    ' closure covers',
);
`,
  },
  {
    name: 'orthogonal-metadata',
    source: `
const orthogonal = JSON.parse(
  readFileSync(new URL('./fixtures/oracles/odd-orthogonal-classes.json', import.meta.url), 'utf8'),
);
verifyOrthogonalInventory(orthogonal);
let oc = 0,
  os = 0,
  orr = 0;
for (const e of orthogonal.cases) {
  const n = verifyOrthogonalCase(api, e);
  oc += n.classes;
  os += n.systems;
  orr += n.rational;
}
console.log(
  'Installed odd orthogonal metadata passed: ' +
    orthogonal.cases.length +
    ' cases, ' +
    oc +
    ' classes, ' +
    os +
    ' local systems, ' +
    orr +
    ' rational classes',
);
`,
  },
  ...fixtureFiles.map((file) => ({
    name: file.slice(0, -'.json'.length),
    source: `
let cases = 0,
  symbolic = 0,
  polynomials = 0,
  coefficients = 0,
  entries = 0;
const file = ${JSON.stringify(file)};
{
  const fixture = JSON.parse(
    readFileSync(new URL('./fixtures/oracles/' + file, import.meta.url), 'utf8'),
  );
  verifyFixtureInventory(file, fixture);
  for (const expected of fixture.cases) {
    const count = verifyFixtureCase(api, fixture, expected);
    cases++;
    if (expected.fieldSize === 'symbolic') {
      symbolic++;
    }
    polynomials += count.polynomials;
    coefficients += count.coefficients;
    entries += count.entries;
  }
}
console.log(
  'Installed exact fixtures passed (' +
    file +
    '): ' +
    cases +
    ' cases, ' +
    symbolic +
    ' symbolic cases, ' +
    polynomials +
    ' polynomial comparisons, ' +
    coefficients +
    ' nonzero exact coefficient comparisons, ' +
    entries +
    ' matrix entries',
);
`,
  })),
];

await runInstalledFixtureBatches(checks, imports);
