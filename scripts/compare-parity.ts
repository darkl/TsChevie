import { readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseJson } from '../test/fixtures/JsonValues.ts';
import { run, withInstalledPackage } from './package-consumer.ts';
import { copyParityPrograms } from './parity-consumer.ts';

export async function compareOracle(output: string) {
  const prefix = 'TSCHEVIE_PARITY ';
  const rows = output
    .split(/\r?\n/)
    .filter((line: string) => line.startsWith(prefix))
    .map((line: string) => parseJson(line.slice(prefix.length)));
  if (rows.length < 100) {
    throw new Error(`Incomplete Chevie.jl oracle output: ${rows.length} cases`);
  }
  await withInstalledPackage(async (consumer: string) => {
    await writeFile(join(consumer, 'oracle.json'), JSON.stringify(rows));
    await copyParityPrograms(consumer);
    console.log(
      run(
        process.execPath,
        [join(consumer, 'test/parity/compare.ts'), join(consumer, 'oracle.json')],
        {
          cwd: consumer,
        },
      ).trim(),
    );
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  if (!process.argv[2]) {
    throw new Error('Provide NDJSON output from scripts/oracles/chevie.jl');
  }
  await compareOracle(await readFile(process.argv[2], 'utf8'));
}
