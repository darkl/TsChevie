import { it } from 'vitest';
import * as api from '../src/index.js';
import { readFixture } from './fixtures/FixtureIO.ts';
import { verifyKLCase, verifyKLInventory } from './fixtures/verify-hecke-kl-basis.ts';

const f = readFixture(
  'hecke-kl-basis.json',
  new URL('./fixtures/oracles/hecke-kl-basis.json', import.meta.url),
);
it('pins complete C-prime and bar coefficients in both CHEVIE normalizations', () => {
  verifyKLInventory(f);
});
for (const c of f.cases) {
  it(c.name + ': exact C-prime/bar coefficients and intrinsic characterizations', () => {
    verifyKLCase(api, c);
  });
}
