import { it } from 'vitest';
import * as api from '../src/index.js';
import { readFixture } from './fixtures/FixtureIO.ts';
import { verifySchurBCase, verifySchurBInventory } from './fixtures/verify-hecke-type-b-schur.ts';

const f = readFixture(
  'hecke-type-b-schur.json',
  new URL('./fixtures/oracles/hecke-type-b-schur.json', import.meta.url),
);
it('pins exact native B/C Schur vectors, labels and complete small-rank traces', () => {
  verifySchurBInventory(f);
});
for (const c of f.cases) {
  it(c.name + ': full exact Schur vector and standard-trace/group controls', () => {
    verifySchurBCase(api, c);
  });
}
