import { it } from 'vitest';
import * as api from '../src/index.js';
import { readFixture } from './fixtures/FixtureIO.ts';
import { verifyCellsCase, verifyCellsInventory } from './fixtures/verify-hecke-cells.ts';

const f = readFixture(
  'hecke-cells.json',
  new URL('./fixtures/oracles/hecke-cells.json', import.meta.url),
);
it('pins complete native C-prime actions, cell preorders and standalone equal-parameter cells', () => {
  verifyCellsInventory(f);
});
for (const c of f.cases) {
  for (const normalization of ['standard', 'normalized'] as const) {
    it(
      c.name + ' ' + normalization + ': exact products, all three cells/preorders and inversion',
      () => {
        verifyCellsCase(api, c, normalization);
      },
    );
  }
}
