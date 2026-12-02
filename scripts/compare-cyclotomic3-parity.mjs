import { readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { repository, run, withInstalledPackage } from './package-consumer.mjs';

export async function compareCyclotomicOracle(output) {
  const prefix = 'TSCHEVIE_CYCLOTOMIC3 ';
  const records = output
    .split(/\r?\n/)
    .filter((line) => line.startsWith(prefix))
    .map((line) => JSON.parse(line.slice(prefix.length)));
  if (records.length !== 72)
    throw new Error(`Expected 72 cyclotomic arithmetic cases, received ${records.length}`);
  await withInstalledPackage(async (consumer) => {
    await writeFile(join(consumer, 'cyclotomic3-oracle.json'), JSON.stringify(records));
    await writeFile(
      join(consumer, 'cyclotomic3-compare.mjs'),
      await readFile(join(repository, 'test/parity/cyclotomic3-compare.mjs')),
    );
    console.log(
      run(
        process.execPath,
        [join(consumer, 'cyclotomic3-compare.mjs'), join(consumer, 'cyclotomic3-oracle.json')],
        { cwd: consumer },
      ).trim(),
    );
  });
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  if (!process.argv[2]) throw new Error('Provide output from scripts/oracles/cyclotomic3.jl');
  await compareCyclotomicOracle(await readFile(process.argv[2], 'utf8'));
}
