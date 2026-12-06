import { readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { repository, run, withInstalledPackage } from './package-consumer.ts';

export async function compareGreenOracle(
  output: string,
  { prefix = 'TSCHEVIE_GREEN ', expectedCases = 112 } = {},
) {
  const records = output
    .split(/\r?\n/)
    .filter((line: string) => line.startsWith(prefix))
    .map((line: string) => JSON.parse(line.slice(prefix.length)));
  if (records.length !== expectedCases)
    throw new Error(
      `Expected ${expectedCases} Green/value oracle cases, received ${records.length}`,
    );
  await withInstalledPackage(async (consumer: string) => {
    await writeFile(join(consumer, 'green-oracle.json'), JSON.stringify(records));
    await writeFile(
      join(consumer, 'green-compare.ts'),
      await readFile(join(repository, 'test/parity/green-compare.ts')),
    );
    console.log(
      run(
        process.execPath,
        [join(consumer, 'green-compare.ts'), join(consumer, 'green-oracle.json')],
        { cwd: consumer },
      ).trim(),
    );
  });
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  if (!process.argv[2]) throw new Error('Provide output from scripts/oracles/green.jl');
  await compareGreenOracle(await readFile(process.argv[2], 'utf8'));
}
