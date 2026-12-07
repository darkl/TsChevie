import { it } from 'vitest';
import * as api from '../src/index.js';
import { readFixture } from './fixtures/FixtureIO.ts';
import {
  verifyHeckeDCase,
  verifyHeckeDInventory,
} from './fixtures/verify-hecke-type-d-characters.ts';

const f = readFixture(
  'hecke-type-d-characters.json',
  new URL('./fixtures/oracles/hecke-type-d-characters.json', import.meta.url),
);
it('pins native D labels, split indices, class words and complete exact tables', () => {
  verifyHeckeDInventory(f);
});
for (const c of f.cases) {
  it(
    c.name + ': full exact native character table and group specialization',
    () => {
      verifyHeckeDCase(api, c);
    },
    20_000,
  );
}
