import { readFixture } from '../../test/fixtures/FixtureIO.ts';

import * as api from 'tschevie';
import { verifyFixtureCase, verifyFixtureInventory } from '../../test/fixtures/verify.ts';

let cases = 0,
  symbolic = 0,
  polynomials = 0,
  coefficients = 0,
  entries = 0;
const file = 'classical-bc-higher.json';
{
  const fixture = readFixture(
    file,
    new URL('../../test/fixtures/oracles/' + file, import.meta.url),
  );
  verifyFixtureInventory(file, fixture);
  for (const expected of fixture.cases) {
    const count = verifyFixtureCase(api, fixture, expected);
    cases++;
    if (expected.fieldSize === 'symbolic') {
      symbolic++;
    }
    polynomials += count.polynomials;
    coefficients += count.coefficients;
    entries += count.entries;
  }
}
console.log(
  'Installed exact fixtures passed (' +
    file +
    '): ' +
    cases +
    ' cases, ' +
    symbolic +
    ' symbolic cases, ' +
    polynomials +
    ' polynomial comparisons, ' +
    coefficients +
    ' nonzero exact coefficient comparisons, ' +
    entries +
    ' matrix entries',
);
