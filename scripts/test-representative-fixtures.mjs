import { runInstalledFixtureBatches } from './fixture-consumer.mjs';

await runInstalledFixtureBatches([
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
