import { it } from 'vitest';
import * as api from '../src/index.js';
import { readFixture } from './fixtures/FixtureIO.ts';
import {
  verifyHeckeACase,
  verifyHeckeAInventory,
} from './fixtures/verify-hecke-type-a-characters.ts';

const fixture = readFixture(
  'hecke-type-a-characters.json',
  new URL('./fixtures/oracles/hecke-type-a-characters.json', import.meta.url),
);
it('pins complete native type-A Hecke character tables and ordinary group specializations', () => {
  verifyHeckeAInventory(fixture);
});
for (const c of fixture.cases) {
  it(c.name + ': full exact coefficients, partitions and minimal class representatives', () => {
    verifyHeckeACase(api, c);
  });
}
