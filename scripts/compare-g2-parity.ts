import { readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseJson } from '../test/fixtures/JsonValues.ts';
import { run, withInstalledPackage } from './package-consumer.ts';
import { copyParityPrograms } from './parity-consumer.ts';

export async function compareG2Oracle(output: string) {
  const prefix = 'TSCHEVIE_G2 ';
  const records = output
    .split(/\r?\n/)
    .filter((line: string) => line.startsWith(prefix))
    .map((line: string) => parseJson(line.slice(prefix.length)));
  if (records.length !== 32) {
    throw new Error(`Expected 32 split G2 oracle cases, received ${records.length}`);
  }
  await withInstalledPackage(async (consumer: string) => {
    await writeFile(join(consumer, 'g2-oracle.json'), JSON.stringify(records));
    await copyParityPrograms(consumer);
    console.log(
      run(
        process.execPath,
        [join(consumer, 'test/parity/g2-compare.ts'), join(consumer, 'g2-oracle.json')],
        {
          cwd: consumer,
        },
      ).trim(),
    );
  });
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  if (!process.argv[2]) {
    throw new Error('Provide output from scripts/oracles/g2.jl');
  }
  await compareG2Oracle(await readFile(process.argv[2], 'utf8'));
}
