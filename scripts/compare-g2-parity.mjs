import { readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { repository, run, withInstalledPackage } from './package-consumer.mjs';

export async function compareG2Oracle(output) {
  const prefix = 'TSCHEVIE_G2 ';
  const records = output
    .split(/\r?\n/)
    .filter((line) => line.startsWith(prefix))
    .map((line) => JSON.parse(line.slice(prefix.length)));
  if (records.length !== 16)
    throw new Error(`Expected 16 split G2 oracle cases, received ${records.length}`);
  await withInstalledPackage(async (consumer) => {
    await writeFile(join(consumer, 'g2-oracle.json'), JSON.stringify(records));
    await writeFile(
      join(consumer, 'g2-compare.mjs'),
      await readFile(join(repository, 'test/parity/g2-compare.mjs')),
    );
    console.log(
      run(process.execPath, [join(consumer, 'g2-compare.mjs'), join(consumer, 'g2-oracle.json')], {
        cwd: consumer,
      }).trim(),
    );
  });
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  if (!process.argv[2]) throw new Error('Provide output from scripts/oracles/g2.jl');
  await compareG2Oracle(await readFile(process.argv[2], 'utf8'));
}
