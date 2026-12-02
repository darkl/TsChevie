import { readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { repository, run, withInstalledPackage } from './package-consumer.mjs';

export async function compareGreenOracle(
  output,
  { prefix = 'TSCHEVIE_GREEN ', expectedCases = 112 } = {},
) {
  const records = output
    .split(/\r?\n/)
    .filter((line) => line.startsWith(prefix))
    .map((line) => JSON.parse(line.slice(prefix.length)));
  if (records.length !== expectedCases)
    throw new Error(
      `Expected ${expectedCases} Green/value oracle cases, received ${records.length}`,
    );
  await withInstalledPackage(async (consumer) => {
    await writeFile(join(consumer, 'green-oracle.json'), JSON.stringify(records));
    await writeFile(
      join(consumer, 'green-compare.mjs'),
      await readFile(join(repository, 'test/parity/green-compare.mjs')),
    );
    console.log(
      run(
        process.execPath,
        [join(consumer, 'green-compare.mjs'), join(consumer, 'green-oracle.json')],
        { cwd: consumer },
      ).trim(),
    );
  });
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  if (!process.argv[2]) throw new Error('Provide output from scripts/oracles/green.jl');
  await compareGreenOracle(await readFile(process.argv[2], 'utf8'));
}
