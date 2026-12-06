import * as api from 'tschevie';
import { readFixture } from '../fixtures/FixtureIO.ts';
import { verifyFixtureCase, verifyFixtureInventory } from '../fixtures/verify.ts';
const fixture = readFixture('classical-d.json', process.argv[2]);
verifyFixtureInventory('classical-d.json', fixture);
let polynomials = 0,
  coefficients = 0,
  entries = 0;
for (const entry of fixture.cases) {
  const counts = verifyFixtureCase(api, fixture, entry);
  polynomials += counts.polynomials;
  coefficients += counts.coefficients;
  entries += counts.entries;
}
console.log(
  `Installed type D parity passed: ${fixture.cases.length} cases, ${polynomials} polynomials, ${coefficients} exact coefficients, ${entries} matrix entries`,
);
