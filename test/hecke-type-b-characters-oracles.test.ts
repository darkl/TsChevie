import { it } from 'vitest';
import * as api from '../src/index.js';
import { readFixture } from './fixtures/FixtureIO.ts';
import {
  verifyHeckeBCase,
  verifyHeckeBInventory,
} from './fixtures/verify-hecke-type-b-characters.ts';

const f = readFixture(
  'hecke-type-b-characters.json',
  new URL('./fixtures/oracles/hecke-type-b-characters.json', import.meta.url),
);
it('pins all native type-B labels, class words and exact coefficient tables', () => {
  verifyHeckeBInventory(f);
});
for (const c of f.cases) {
  it(c.name + ': full exact native character table and group specialization', () => {
    verifyHeckeBCase(api, c);
  });
}
