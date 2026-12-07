import { it } from 'vitest';
import * as api from '../src/index.js';
import { readFixture } from './fixtures/FixtureIO.ts';
import {
  verifyHeckeF4Case,
  verifyHeckeF4Inventory,
} from './fixtures/verify-hecke-f4-characters.ts';

const f = readFixture(
  'hecke-f4-characters.json',
  new URL('./fixtures/oracles/hecke-f4-characters.json', import.meta.url),
);
it('pins the complete labeled F4 tables, exact provenance and four-root homogeneity', () => {
  verifyHeckeF4Inventory(f);
});
for (const c of f.cases) {
  it(
    c.name + ': every exact coefficient, native label and separate matrix control',
    () => {
      verifyHeckeF4Case(api, f, c);
    },
    20_000,
  );
}
