import { readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { repository, run, withInstalledPackage } from './package-consumer.ts';

export async function compareCharacteristic3Oracle(output: string) {
  const prefix = 'TSCHEVIE_G2_P3 ';
  const records = output
    .split(/\r?\n/)
    .filter((line: string) => line.startsWith(prefix))
    .map((line: string) => JSON.parse(line.slice(prefix.length)));
  if (records.length !== 8)
    throw new Error(`Expected 8 characteristic-3 reference cases, received ${records.length}`);
  await withInstalledPackage(async (consumer: string) => {
    await writeFile(join(consumer, 'g2-characteristic3-reference.json'), JSON.stringify(records));
    await writeFile(
      join(consumer, 'g2-characteristic3-compare.ts'),
      await readFile(join(repository, 'test/parity/g2-characteristic3-compare.ts')),
    );
    console.log(
      run(
        process.execPath,
        [
          join(consumer, 'g2-characteristic3-compare.ts'),
          join(consumer, 'g2-characteristic3-reference.json'),
        ],
        { cwd: consumer },
      ).trim(),
    );
  });
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  if (!process.argv[2])
    throw new Error('Provide output from scripts/oracles/g2-characteristic3.jl');
  await compareCharacteristic3Oracle(await readFile(process.argv[2], 'utf8'));
}
