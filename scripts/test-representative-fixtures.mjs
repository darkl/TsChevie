import { runInstalledFixtureBatches } from './fixture-consumer.mjs';

await runInstalledFixtureBatches([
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
    source: `import * as api from 'tschevie';
import { verifyF4BadValueFixtures } from './fixtures/verify-f4-bad-values.mjs';
console.log('Installed bad-characteristic F4 actual values passed: ' + JSON.stringify(verifyF4BadValueFixtures(api)));`,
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
    source: `import * as api from 'tschevie';
import { verifyF4BadGreenICCFixtures } from './fixtures/verify-f4-bad-green-icc.mjs';
console.log('Installed bad-characteristic F4 Green and ICC passed: ' + JSON.stringify(verifyF4BadGreenICCFixtures(api)));`,
  },
  {
    name: 'f4-green-icc',
    source: `import * as api from 'tschevie';
import { verifyF4GreenICCFixtures } from './fixtures/verify-f4-green-icc.mjs';
console.log('Installed F4 Green and ICC passed: ' + JSON.stringify(verifyF4GreenICCFixtures(api)));`,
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
    source: `import * as api from 'tschevie';
import { verifyICCHalfSpinTwistedFixtures } from './fixtures/verify-icc-half-spin-twisted.mjs';
console.log('Installed kernel-preserving half-spin ICC passed: ' + JSON.stringify(verifyICCHalfSpinTwistedFixtures(api)));`,
  },
  {
    name: 'icc-triality',
    source: `import * as api from 'tschevie';
import { verifyICCTrialityFixtures } from './fixtures/verify-icc-triality.mjs';
console.log('Installed triality ICC passed: ' + JSON.stringify(verifyICCTrialityFixtures(api)));`,
  },
  {
    name: 'icc-twisted-d',
    source: `import * as api from 'tschevie';
import { verifyICCTwistedDFixtures } from './fixtures/verify-icc-twisted-d.mjs';
console.log('Installed order-two D ICC passed: ' + JSON.stringify(verifyICCTwistedDFixtures(api, true)));`,
  },
  {
    name: 'icc-d',
    source: `import * as api from 'tschevie';
import { verifyICCDFixtures } from './fixtures/verify-icc-d.mjs';
console.log('Installed split D ICC passed: ' + JSON.stringify(verifyICCDFixtures(api, true)));`,
  },
  {
    name: 'icc-bc',
    source: `import * as api from 'tschevie';
import { verifyICCBCFixtures } from './fixtures/verify-icc-bc.mjs';
console.log('Installed split B/C ICC passed: ' + JSON.stringify(verifyICCBCFixtures(api, true)));`,
  },
  {
    name: 'icc-unitary',
    source: `import * as api from 'tschevie';
import { verifyICCUnitaryFixtures } from './fixtures/verify-icc-unitary.mjs';
console.log('Installed unitary ICC passed: ' + JSON.stringify(verifyICCUnitaryFixtures(api)));`,
  },
  {
    name: 'icc-split-a-center',
    source: `import * as api from 'tschevie';
import { verifyICCCenterFixtures } from './fixtures/verify-icc-split-a-center.mjs';
console.log('Installed split A central-series ICC passed: ' + JSON.stringify(verifyICCCenterFixtures(api)));`,
  },
  {
    name: 'icc-a',
    source: `import * as api from 'tschevie';
import { verifyICCAFixtures } from './fixtures/verify-icc-a.mjs';
console.log('Installed split A ICC passed: ' + JSON.stringify(verifyICCAFixtures(api)));`,
  },
  {
    name: 'triality-characters',
    source: `import * as api from 'tschevie';
import {verifyTrialityCharacterFixtures} from './fixtures/verify-triality-characters.mjs';
console.log('Installed triality characters passed: ' + JSON.stringify(verifyTrialityCharacterFixtures(api)));
`,
  },
  {
    name: 'twisted-d-characters',
    source: `import * as api from 'tschevie';
import {verifyTwistedDCharacterFixtures} from './fixtures/verify-twisted-d-characters.mjs';
console.log('Installed order-two D characters passed: ' + JSON.stringify(verifyTwistedDCharacterFixtures(api)));
`,
  },
  {
    name: 'd-characters',
    source: `import * as api from 'tschevie';
import {verifyDCharacterFixtures} from './fixtures/verify-d-characters.mjs';
console.log('Installed split D characters passed: ' + JSON.stringify(verifyDCharacterFixtures(api)));
`,
  },
  {
    name: 'bc-characters',
    source: `import * as api from 'tschevie';
import { verifyBCCharacterFixtures } from './fixtures/verify-bc-characters.mjs';
console.log('Installed split B/C characters passed: ' + JSON.stringify(verifyBCCharacterFixtures(api)));
`,
  },
  {
    name: 'representative-values',
    source: `import * as api from 'tschevie';
import { verifyRepresentativeFixtures } from './fixtures/representative.mjs';
console.log('Installed representative exact fixtures passed: ' + JSON.stringify(verifyRepresentativeFixtures(api)));
`,
  },
  {
    name: 'unitary-characters',
    source: `import * as api from 'tschevie';
import { verifyUnitaryCharacterFixtures } from './fixtures/verify-unitary-characters.mjs';
console.log('Installed unitary characters passed: ' + JSON.stringify(verifyUnitaryCharacterFixtures(api)));
`,
  },
]);
