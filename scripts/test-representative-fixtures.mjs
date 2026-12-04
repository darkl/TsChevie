import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { run } from './package-consumer.mjs';
import { withInstalledFixtures } from './fixture-consumer.mjs';

await withInstalledFixtures(async (consumer) => {
  const entry = join(consumer, 'representative.mjs');
  await writeFile(
    entry,
    `import * as api from 'tschevie';
import { verifyRepresentativeFixtures } from './fixtures/representative.mjs';
import { verifyUnitaryCharacterFixtures } from './fixtures/verify-unitary-characters.mjs';
console.log('Installed representative exact fixtures passed: ' + JSON.stringify(verifyRepresentativeFixtures(api)));
console.log('Installed unitary characters passed: ' + JSON.stringify(verifyUnitaryCharacterFixtures(api)));
`,
  );
  run(process.execPath, [entry], { cwd: consumer, stdio: 'inherit' });
});
