import { expect, it } from 'vitest';
import * as api from '../src/index.js';
import { readFixture } from './fixtures/FixtureIO.ts';
import { verifySchurCase, verifySchurInventory } from './fixtures/verify-hecke-type-a-schur.ts';

const f = readFixture(
  'hecke-type-a-schur.json',
  new URL('./fixtures/oracles/hecke-type-a-schur.json', import.meta.url),
);
it('pins full exact native Schur vectors, group controls and small-rank traces', () => {
  verifySchurInventory(f);
});
for (const c of f.cases) {
  it(c.name + ': exact Schur coefficients, row indices and standard trace', () => {
    verifySchurCase(api, c);
  });
}
it('exposes a standalone Schur vector in character-row order', () => {
  const H = new api.HeckeAlgebra(new api.Coxeter('A', 1), 1);
  expect(api.schurElements(H).map((s) => s.toString())).toEqual(['2', '2']);
});
