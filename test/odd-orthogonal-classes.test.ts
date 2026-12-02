import { readFileSync } from 'node:fs';
import { it, expect } from 'vitest';
import * as api from '../src/index.js';
import { verifyOrthogonalInventory, verifyOrthogonalCase } from './fixtures/verify-orthogonal.mjs';
const fixture = JSON.parse(
  readFileSync(new URL('./fixtures/oracles/odd-orthogonal-classes.json', import.meta.url), 'utf8'),
);
it('retains the complete odd-characteristic oracle matrix', () =>
  verifyOrthogonalInventory(fixture));
for (const c of fixture.cases)
  it(`odd classes ${c.family}${c.dimension} p=${c.characteristic} q=${c.fieldSize}`, () =>
    verifyOrthogonalCase(api, c));
it('does not infer value support from orthogonal isogeny or twisted class metadata', () => {
  for (const f of ['so', 'so-', 'pso-'] as const) {
    const uc = api.unipotentClasses(api.rootdatum(f, 10), 3);
    expect(() => api.greenTable(uc)).toThrow(/connected center|split/);
  }
});
