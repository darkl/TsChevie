import { it } from 'vitest';
import * as api from '../src/index.js';
import { readFixture } from './fixtures/FixtureIO.ts';
import { verifySchurDCase, verifySchurDInventory } from './fixtures/verify-hecke-type-d-schur.ts';

const f = readFixture(
  'hecke-type-d-schur.json',
  new URL('./fixtures/oracles/hecke-type-d-schur.json', import.meta.url),
);
it('pins native D Schur vectors, split labels and complete D4 basis traces', () => {
  verifySchurDInventory(f);
});
for (const c of f.cases) {
  // Complete basis identities also run under coverage instrumentation.
  it(
    c.name + ': exact Schur vector and standard-trace/group controls',
    () => {
      verifySchurDCase(api, c);
    },
    60_000,
  );
}
