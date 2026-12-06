import { readFixture } from '../../test/fixtures/FixtureIO.ts';

import * as api from 'tschevie';
import { verifySpinCase, verifySpinInventory } from '../../test/fixtures/verify-spin.ts';

const spin = readFixture(
  'spin-class-records.json',
  new URL('../../test/fixtures/oracles/spin-class-records.json', import.meta.url),
);
verifySpinInventory(spin);
let spinClasses = 0,
  spinCovers = 0;
for (const e of spin.cases) {
  const n = verifySpinCase(api, e);
  spinClasses += n.classes;
  spinCovers += n.covers;
}
console.log(
  'Installed geometric Spin metadata passed: ' +
    spin.cases.length +
    ' cases, ' +
    spinClasses +
    ' classes, ' +
    spinCovers +
    ' closure covers',
);
