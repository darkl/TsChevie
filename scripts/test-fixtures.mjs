import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { repository, run, withInstalledPackage } from './package-consumer.mjs';
import { fixtureFiles } from '../test/fixtures/verify.mjs';
await withInstalledPackage(async (consumer) => {
  await mkdir(join(consumer, 'fixtures/oracles'), { recursive: true });
  for (const file of [
    'canonical.mjs',
    'verify.mjs',
    'verify-classes.mjs',
    'oracles/unipotent-classes.json',
    ...fixtureFiles.map((file) => 'oracles/' + file),
  ])
    await writeFile(
      join(consumer, 'fixtures', file),
      await readFile(join(repository, 'test/fixtures', file)),
    );
  await writeFile(
    join(consumer, 'check.mjs'),
    `
import * as api from 'tschevie';
import {readFileSync} from 'node:fs';
import {fixtureFiles,verifyFixtureCase,verifyFixtureInventory} from './fixtures/verify.mjs';
import {verifyClassCase,verifyClassInventory} from './fixtures/verify-classes.mjs';
let cases=0,symbolic=0,polynomials=0,coefficients=0,entries=0;
for(const file of fixtureFiles){const fixture=JSON.parse(readFileSync(new URL('./fixtures/oracles/'+file,import.meta.url),'utf8'));verifyFixtureInventory(file,fixture);
 for(const expected of fixture.cases){const count=verifyFixtureCase(api,fixture,expected);cases++;if(expected.fieldSize==='symbolic')symbolic++;polynomials+=count.polynomials;coefficients+=count.coefficients;entries+=count.entries;}}
const classes=JSON.parse(readFileSync(new URL('./fixtures/oracles/unipotent-classes.json',import.meta.url),'utf8'));
verifyClassInventory(classes);let classRecords=0;for(const e of classes.cases)classRecords+=verifyClassCase(api,e);
console.log('Installed geometric classes passed: '+classes.cases.length+' cases, '+classRecords+' complete records');
console.log('Installed exact fixtures passed: '+cases+' cases, '+symbolic+' symbolic cases, '+polynomials+' polynomial comparisons, '+coefficients+' nonzero exact coefficient comparisons, '+entries+' matrix entries');
`,
  );
  console.log(
    run(process.execPath, [join(consumer, 'check.mjs')], {
      cwd: consumer,
      maxBuffer: 8 * 1024 * 1024,
    }).trim(),
  );
});
