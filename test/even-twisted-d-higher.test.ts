import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import * as api from '../src/index.js';
import {
  verifyHigherInventory,
  verifyHigherCertificate,
} from './fixtures/verify-even-twisted-d-higher.mjs';
import { verifyEvenTwistedDCase } from './fixtures/verify-even-twisted-d-values.mjs';
const fixture = JSON.parse(
  readFileSync(new URL('./fixtures/oracles/even-twisted-d-higher.json', import.meta.url), 'utf8'),
);

const green = JSON.parse(
  readFileSync(new URL('./fixtures/oracles/twisted-d-values.json', import.meta.url), 'utf8'),
);

it('pins the full rank-six exact reconstruction in both column conventions', () => {
  verifyHigherInventory(fixture, green);
  const entry = fixture.cases[0];
  expect(
    entry.heckeCharacterParameters.map((pair: api.Bipartition) =>
      api.ClassicalSymbol.fromBipartition(pair, 2).toJSON(),
    ),
  ).toEqual(entry.unipotentSymbols);
});

it('fixes all five nonuniform signs independently by exact Hecke/Bruhat certificates', () => {
  expect(verifyHigherCertificate(fixture.cases[0]).normalization).toEqual([1, 1, 1, 1, 1]);
});

for (const entry of fixture.cases) {
  for (const control of entry.controls) {
    it(`${control.family}${control.dimension} p=2: complete public unipotent coefficients, both column bases and recomposition`, () => {
      verifyEvenTwistedDCase(api, entry, green, control);
    });
  }
}

it('keeps uncertified higher nonuniform blocks explicit', () => {
  const group = api.rootdatum('pso-', 14);
  const classes = api.unipotentClasses(group, 2);
  expect(classes.springerSeries[1].relativeRank).toBe(3);
  expect(classes.springerSeries[1].localSystems).toHaveLength(10);
  expect(() => api.unipotentValues(classes)).toThrow(/verified in ranks 4 through 6/);
  expect(() => api.unipotentValues(group, 4)).toThrow(/verified in ranks 4 through 6/);
});
