import { readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseJson } from '../test/fixtures/JsonValues.ts';
import { run, withInstalledPackage } from './package-consumer.ts';
import { copyParityPrograms } from './parity-consumer.ts';

export async function compareCharacteristic2Oracle(output: string) {
  const prefix = 'TSCHEVIE_G2_P2 ';
  const records = output
    .split(/\r?\n/)
    .filter((line: string) => line.startsWith(prefix))
    .map((line: string) => parseJson(line.slice(prefix.length)));
  if (records.length !== 14) {
    throw new Error(`Expected 14 characteristic-2 reference cases, received ${records.length}`);
  }
  await withInstalledPackage(async (consumer: string) => {
    await writeFile(join(consumer, 'g2-characteristic2-reference.json'), JSON.stringify(records));
    await copyParityPrograms(consumer);
    console.log(
      run(
        process.execPath,
        [
          join(consumer, 'test/parity/g2-characteristic2-compare.ts'),
          join(consumer, 'g2-characteristic2-reference.json'),
        ],
        { cwd: consumer },
      ).trim(),
    );
  });
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  if (!process.argv[2]) {
    throw new Error('Provide output from scripts/oracles/g2-characteristic2.jl');
  }
  await compareCharacteristic2Oracle(await readFile(process.argv[2], 'utf8'));
}
