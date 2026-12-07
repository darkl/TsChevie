import { it } from 'vitest';
import * as api from '../src/index.js';
import { readFixture } from './fixtures/FixtureIO.ts';
import { verifyF4SchurCase, verifyF4SchurInventory } from './fixtures/verify-hecke-f4-schur.ts';

const f = readFixture(
  'hecke-f4-schur.json',
  new URL('./fixtures/oracles/hecke-f4-schur.json', import.meta.url),
);

it('pins the complete labeled F4 Schur inventory and exact trace certificates', () => {
  verifyF4SchurInventory(f);
});

for (const c of f.cases) {
  it(
    c.name + ': exact Schur coefficients and canonical trace',
    () => {
      verifyF4SchurCase(api, f, c);
    },
    60_000,
  );
}
