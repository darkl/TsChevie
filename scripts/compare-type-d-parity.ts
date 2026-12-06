import { readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { oracleRecords, parseOracleHeader, readFixture } from '../test/fixtures/FixtureIO.ts';
import { fixtureManifest, revision } from '../test/fixtures/verify.ts';
import { repository, run, withInstalledPackage } from './package-consumer.ts';
import { copyParityPrograms } from './parity-consumer.ts';
export async function compareTypeDOracle(output: string) {
  const lines = output.split(/\r?\n/);
  const source = lines.find(
    (line: string) =>
      line.startsWith('TSCHEVIE_D_SOURCE ') || line.startsWith('TSCHEVIE_FIXTURE_SOURCE '),
  );
  if (
    !source ||
    parseOracleHeader('classical-d.json', source.slice(source.indexOf(' ') + 1)).revision !==
      revision
  ) {
    throw new Error('Type D oracle lacks its pinned revision header');
  }
  const cases = oracleRecords('classical-d.json', 'cases', lines, 'TSCHEVIE_D ');
  if (cases.length !== fixtureManifest['classical-d.json'].cases) {
    throw new Error('Incomplete type D oracle cases');
  }
  const fixture = readFixture(
    'classical-d.json',
    join(repository, 'test/fixtures/oracles/classical-d.json'),
  );
  fixture.cases = cases;
  await withInstalledPackage(async (consumer: string) => {
    await copyParityPrograms(consumer);
    await writeFile(join(consumer, 'd-oracle.json'), JSON.stringify(fixture));
    console.log(
      run(
        process.execPath,
        [join(consumer, 'test/parity/d-compare.ts'), join(consumer, 'd-oracle.json')],
        { cwd: consumer },
      ).trim(),
    );
  });
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  if (!process.argv[2]) {
    throw new Error('Provide output from scripts/oracles/classical-d.jl');
  }
  await compareTypeDOracle(await readFile(process.argv[2], 'utf8'));
}
