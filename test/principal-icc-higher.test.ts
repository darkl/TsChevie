import { it } from 'vitest';
import * as api from '../src/index.js';
import { readFixture } from './fixtures/FixtureIO.ts';
import {
  verifyPrincipalICCHigherCase,
  verifyPrincipalICCHigherInventory,
  verifyPrincipalICCIsogenies,
} from './fixtures/verify-principal-icc-higher.ts';

const fixture = readFixture(
  'principal-icc-higher.json',
  new URL('./fixtures/oracles/principal-icc-higher.json', import.meta.url),
);

it('pins the bounded higher-rank classical principal ICC inventory', () => {
  verifyPrincipalICCHigherInventory(fixture);
});

for (const c of fixture.cases) {
  it(`${c.kind} ${c.family}${c.parameters}: every labeled principal ICC coefficient`, () => {
    verifyPrincipalICCHigherCase(api, c);
  }, 30_000);
}

it('keeps lattice-sensitive component metadata on isogeny-invariant principal factors', () => {
  verifyPrincipalICCIsogenies(api, fixture);
});
