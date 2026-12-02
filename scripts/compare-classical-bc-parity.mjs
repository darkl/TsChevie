import { readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { repository, run, withInstalledPackage } from './package-consumer.mjs';
export async function compareClassicalBCOracle(output) {
  const prefix = 'TSCHEVIE_BC ',
    records = output
      .split(/\r?\n/)
      .filter((line) => line.startsWith(prefix))
      .map((line) => JSON.parse(line.slice(prefix.length)));
  if (records.length !== 55)
    throw new Error(`Expected 55 split B/C cases, received ${records.length}`);
  await withInstalledPackage(async (consumer) => {
    await writeFile(join(consumer, 'bc-oracle.json'), JSON.stringify(records));
    await writeFile(
      join(consumer, 'bc-compare.mjs'),
      await readFile(join(repository, 'test/parity/classical-bc-compare.mjs')),
    );
    console.log(
      run(process.execPath, [join(consumer, 'bc-compare.mjs'), join(consumer, 'bc-oracle.json')], {
        cwd: consumer,
      }).trim(),
    );
  });
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  if (!process.argv[2]) throw new Error('Provide output from scripts/oracles/classical-bc.jl');
  await compareClassicalBCOracle(await readFile(process.argv[2], 'utf8'));
}
