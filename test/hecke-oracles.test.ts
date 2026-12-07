import { it } from 'vitest';
import * as api from '../src/index.js';
import { readFixture } from './fixtures/FixtureIO.ts';
import { verifyHeckeCase, verifyHeckeInventory } from './fixtures/verify-hecke-standard-basis.ts';

const f = readFixture(
  'hecke-standard-basis.json',
  new URL('./fixtures/oracles/hecke-standard-basis.json', import.meta.url),
);
it('pins literal CHEVIE bases and exact coefficient provenance', () => {
  verifyHeckeInventory(f);
});
for (const c of f.cases) {
  it(c.name + ': every stored standard-basis coefficient and nonreduced word', () => {
    verifyHeckeCase(api, c);
  });
}
