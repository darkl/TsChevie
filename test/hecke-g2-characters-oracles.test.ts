import { it } from 'vitest';
import * as api from '../src/index.js';
import { readFixture } from './fixtures/FixtureIO.ts';
import {
  verifyHeckeG2Case,
  verifyHeckeG2Inventory,
} from './fixtures/verify-hecke-g2-characters.ts';

const f = readFixture(
  'hecke-g2-characters.json',
  new URL('./fixtures/oracles/hecke-g2-characters.json', import.meta.url),
);
it('pins exact G2 labels, independent roots and full dihedral trace inventory', () => {
  verifyHeckeG2Inventory(f);
});
for (const c of f.cases) {
  it(c.name + ': complete labeled character table and independent dihedral representations', () => {
    verifyHeckeG2Case(api, c);
  });
}
