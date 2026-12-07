import { it } from 'vitest';
import * as api from '../src/index.js';
import { readFixture } from './fixtures/FixtureIO.ts';
import { verifyG2SchurCase, verifyG2SchurInventory } from './fixtures/verify-hecke-g2-schur.ts';

const f = readFixture(
  'hecke-g2-schur.json',
  new URL('./fixtures/oracles/hecke-g2-schur.json', import.meta.url),
);
it('pins labeled G2 Schurs, native zero sentinels and unchanged full-trace links', () => {
  verifyG2SchurInventory(f);
});
for (const c of f.cases) {
  it(
    c.name + ': exact Schur vector, standard trace and group specialization',
    () => {
      verifyG2SchurCase(api, c);
    },
    20_000,
  );
}
