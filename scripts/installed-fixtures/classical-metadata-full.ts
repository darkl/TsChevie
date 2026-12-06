import { readFixture } from '../../test/fixtures/FixtureIO.ts';

import * as api from 'tschevie';
import {
  verifyClassicalMetadataCase,
  verifyClassicalMetadataInventory,
} from '../../test/fixtures/verify-classical-metadata.ts';

const metadata = readFixture(
  'classical-class-metadata.json',
  new URL('../../test/fixtures/oracles/classical-class-metadata.json', import.meta.url),
);
verifyClassicalMetadataInventory(metadata);
let records = 0,
  systems = 0,
  covers = 0;
for (const e of metadata.cases) {
  const n = verifyClassicalMetadataCase(api, e);
  records += n.classes;
  systems += n.localSystems;
  covers += n.covers;
}
console.log(
  'Installed classical metadata passed: ' +
    metadata.cases.length +
    ' cases, ' +
    records +
    ' classes, ' +
    systems +
    ' local systems, ' +
    covers +
    ' closure covers',
);
