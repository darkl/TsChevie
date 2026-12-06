import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { repository, run, withInstalledPackage } from './package-consumer.ts';
import { revision, fixtureManifest } from '../test/fixtures/verify.ts';
export async function compareTypeDOracle(output: string) {
  const lines = output.split(/\r?\n/);
  const source = lines.find(
    (line: string) => line.startsWith('TSCHEVIE_D_SOURCE ') || line.startsWith('TSCHEVIE_FIXTURE_SOURCE '),
  );
  if (!source || JSON.parse(source.slice(source.indexOf(' ') + 1)).revision !== revision)
    throw new Error('Type D oracle lacks its pinned revision header');
  const cases = lines
    .filter((line: string) => line.startsWith('TSCHEVIE_D '))
    .map((line: string) => JSON.parse(line.slice('TSCHEVIE_D '.length)));
  if (cases.length !== fixtureManifest['classical-d.json'].cases)
    throw new Error('Incomplete type D oracle cases');
  const fixture = JSON.parse(
    await readFile(join(repository, 'test/fixtures/oracles/classical-d.json'), 'utf8'),
  );
  fixture.cases = cases;
  await withInstalledPackage(async (consumer: string) => {
    await mkdir(join(consumer, 'fixtures'));
    for (const file of ['canonical.ts', 'verify.ts'] as const)
      await writeFile(
        join(consumer, 'fixtures', file),
        await readFile(join(repository, 'test/fixtures', file)),
      );
    await writeFile(join(consumer, 'd-oracle.json'), JSON.stringify(fixture));
    await writeFile(
      join(consumer, 'd-compare.ts'),
      `
import * as api from 'tschevie';
import {readFileSync} from 'node:fs';
import {verifyFixtureCase,verifyFixtureInventory} from './fixtures/verify.ts';
const fixture=JSON.parse(readFileSync(new URL('./d-oracle.json',import.meta.url),'utf8'));
verifyFixtureInventory('classical-d.json',fixture);
let polynomials=0,coefficients=0,entries=0;
for(const e of fixture.cases){const n=verifyFixtureCase(api,fixture,e);polynomials+=n.polynomials;coefficients+=n.coefficients;entries+=n.entries;}
console.log('Installed type D parity passed: '+fixture.cases.length+' cases, '+polynomials+' polynomials, '+coefficients+' exact coefficients, '+entries+' matrix entries');
`,
    );
    console.log(run(process.execPath, [join(consumer, 'd-compare.ts')], { cwd: consumer }).trim());
  });
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  if (!process.argv[2]) throw new Error('Provide output from scripts/oracles/classical-d.jl');
  await compareTypeDOracle(await readFile(process.argv[2], 'utf8'));
}
