import { readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseJson } from '../test/fixtures/JsonValues.ts';
import { run, withInstalledPackage } from './package-consumer.ts';
import { copyParityPrograms } from './parity-consumer.ts';

export async function compareCyclotomicOracle(output: string) {
  const prefix = 'TSCHEVIE_CYCLOTOMIC3 ';
  const records = output
    .split(/\r?\n/)
    .filter((line: string) => line.startsWith(prefix))
    .map((line: string) => parseJson(line.slice(prefix.length)));
  if (records.length !== 72) {
    throw new Error(`Expected 72 cyclotomic arithmetic cases, received ${records.length}`);
  }
  await withInstalledPackage(async (consumer: string) => {
    await writeFile(join(consumer, 'cyclotomic3-oracle.json'), JSON.stringify(records));
    await copyParityPrograms(consumer);
    console.log(
      run(
        process.execPath,
        [
          join(consumer, 'test/parity/cyclotomic3-compare.ts'),
          join(consumer, 'cyclotomic3-oracle.json'),
        ],
        { cwd: consumer },
      ).trim(),
    );
  });
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  if (!process.argv[2]) {
    throw new Error('Provide output from scripts/oracles/cyclotomic3.jl');
  }
  await compareCyclotomicOracle(await readFile(process.argv[2], 'utf8'));
}
