import { readFixture } from '../../test/fixtures/FixtureIO.ts';

import * as api from 'tschevie';
import {
  verifyOrthogonalCase,
  verifyOrthogonalInventory,
} from '../../test/fixtures/verify-orthogonal.ts';

const orthogonal = readFixture(
  'odd-orthogonal-classes.json',
  new URL('../../test/fixtures/oracles/odd-orthogonal-classes.json', import.meta.url),
);
verifyOrthogonalInventory(orthogonal);
let oc = 0,
  os = 0,
  orr = 0;
for (const e of orthogonal.cases) {
  const n = verifyOrthogonalCase(api, e);
  oc += n.classes;
  os += n.systems;
  orr += n.rational;
}
console.log(
  'Installed odd orthogonal metadata passed: ' +
    orthogonal.cases.length +
    ' cases, ' +
    oc +
    ' classes, ' +
    os +
    ' local systems, ' +
    orr +
    ' rational classes',
);
