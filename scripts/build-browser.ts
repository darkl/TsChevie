import { cp, mkdir, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { repository } from './package-consumer.ts';
import { buildPicker, reportSizes } from './browser/PickerBuild.ts';

const output = join(repository, 'browser-dist');
const { assets, report } = await buildPicker(repository);
// Remove only this build's dedicated output. Old content hashes must not
// survive in the deployable tree or inflate its reported footprint.
await rm(output, { recursive: true, force: true });
await mkdir(join(output, 'chunks'), { recursive: true });
for (const [file, bytes] of assets) {
  await writeFile(join(output, file), bytes);
}
for (const name of ['LICENSE', 'LICENSES', 'NOTICE']) {
  await cp(join(repository, name), join(output, name), { recursive: true });
}
await writeFile(join(output, 'sizes.json'), JSON.stringify(report, null, 2) + '\n');
reportSizes(report);
console.log('Wrote browser-dist/picker.js, chunks, licenses and sizes.json');
