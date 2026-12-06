import { readFixture } from '../../test/fixtures/FixtureIO.ts';

import * as api from 'tschevie';
import {
  verifyCharacterCase,
  verifyCharacterInventory,
} from '../../test/fixtures/verify-unipotent-characters.ts';

const characters = readFixture(
  'unipotent-characters-a.json',
  new URL('../../test/fixtures/oracles/unipotent-characters-a.json', import.meta.url),
);
verifyCharacterInventory(characters);
let uc = 0,
  up = 0,
  ut = 0;
for (const e of characters.cases) {
  const n = verifyCharacterCase(api, e);
  uc += n.characters;
  up += n.polynomials;
  ut += n.coefficients;
}
console.log(
  'Installed unipotent characters passed: ' +
    characters.cases.length +
    ' cases, ' +
    uc +
    ' characters, ' +
    up +
    ' polynomial comparisons, ' +
    ut +
    ' exact coefficient comparisons',
);
