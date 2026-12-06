import { readFixture } from '../../test/fixtures/FixtureIO.ts';

import * as api from 'tschevie';
import {
  verifySpinDescentCase,
  verifySpinDescentInventory,
} from '../../test/fixtures/verify-spin-descent.ts';

const descent = readFixture(
  'spin-descent.json',
  new URL('../../test/fixtures/oracles/spin-descent.json', import.meta.url),
);
verifySpinDescentInventory(descent);
let dc = 0,
  dz = 0,
  dq = 0;
for (const e of descent.cases) {
  const n = verifySpinDescentCase(api, e);
  dc += n.classes;
  dz += n.centerContrasts;
  dq += n.countContrasts;
}
console.log(
  'Installed Spin descent passed: ' +
    descent.cases.length +
    ' cases, ' +
    dc +
    ' classes, ' +
    dz +
    ' center contrasts, ' +
    dq +
    ' rational-count contrasts',
);
