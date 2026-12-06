import { readFixture } from '../../test/fixtures/FixtureIO.ts';

import * as api from 'tschevie';
import { verifyClassCase, verifyClassInventory } from '../../test/fixtures/verify-classes.ts';

const classes = readFixture(
  'unipotent-classes.json',
  new URL('../../test/fixtures/oracles/unipotent-classes.json', import.meta.url),
);
verifyClassInventory(classes);
let classRecords = 0;
for (const e of classes.cases) {
  classRecords += verifyClassCase(api, e);
}
console.log(
  'Installed geometric classes passed: ' +
    classes.cases.length +
    ' cases, ' +
    classRecords +
    ' complete records',
);
