import { readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseJson } from '../test/fixtures/JsonValues.ts';
import { run, withInstalledPackage } from './package-consumer.ts';
import { copyParityPrograms } from './parity-consumer.ts';

export async function compareGreenOracle(
  output: string,
  {
    prefix = 'TSCHEVIE_GREEN ',
    expectedCases = 112,
  }: { readonly prefix?: string; readonly expectedCases?: number } = {},
) {
  const records = output
    .split(/\r?\n/)
    .filter((line: string) => line.startsWith(prefix))
    .map((line: string) => parseJson(line.slice(prefix.length)));
  if (records.length !== expectedCases) {
    throw new Error(
      `Expected ${expectedCases} Green/value oracle cases, received ${records.length}`,
    );
  }
  await withInstalledPackage(async (consumer: string) => {
    await writeFile(join(consumer, 'green-oracle.json'), JSON.stringify(records));
    await copyParityPrograms(consumer);
    console.log(
      run(
        process.execPath,
        [join(consumer, 'test/parity/green-compare.ts'), join(consumer, 'green-oracle.json')],
        { cwd: consumer },
      ).trim(),
    );
  });
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  if (!process.argv[2]) {
    throw new Error('Provide output from scripts/oracles/green.jl');
  }
  await compareGreenOracle(await readFile(process.argv[2], 'utf8'));
}
