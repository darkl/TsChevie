import { expect, it } from 'vitest';
import * as api from '../src/index.js';
import { readFixture } from './fixtures/FixtureIO.ts';
import {
  higherGreenFixture,
  verifyHigherCertificate,
  verifyHigherInventory,
} from './fixtures/verify-even-twisted-d-higher.ts';
import { verifyEvenTwistedDCase } from './fixtures/verify-even-twisted-d-values.ts';

const fixture = readFixture(
  'even-twisted-d-rank-eight.json',
  new URL('./fixtures/oracles/even-twisted-d-rank-eight.json', import.meta.url),
);
const originalGreen = readFixture(
  'twisted-d-values.json',
  new URL('./fixtures/oracles/twisted-d-values.json', import.meta.url),
);
const green = higherGreenFixture(fixture, originalGreen);
const entry = fixture.cases[0];

it('pins complete rank-eight tables and exact recomposition in both column bases', () => {
  verifyHigherInventory(fixture, originalGreen, { ranks: [8], greenRanks: [8], symbolRanks: [] });
  expect(entry.unipotent).toHaveLength(110);
  expect(entry.columnNames).toHaveLength(110);
  expect(entry.ordinaryDecomposition).toHaveLength(90);
  expect(entry.nonuniform).toHaveLength(20);
  expect('negativeWitnesses' in entry ? entry.negativeWitnesses : undefined).toBeUndefined();
  expect(
    entry.heckeCharacterParameters.map((pair) =>
      api.ClassicalSymbol.fromBipartition([pair[0], pair[1]], 2).toJSON(),
    ),
  ).toEqual(entry.unipotentSymbols);
}, 300000);

it('certifies all twenty signs with nineteen exact polynomial bounds', () => {
  const result = verifyHigherCertificate(entry);
  expect(result.normalization).toEqual(Array<number>(20).fill(1));
  expect(result.excluded).toBe('1048574');
  expect(result.steps).toBe(19);
  expect(result.tracePairs).toBe(10);
}, 120000);

for (const control of entry.controls) {
  it(`${control.family}${control.dimension} p=2: full public API coefficients, labels and both column conventions`, () => {
    verifyEvenTwistedDCase(api, entry, green, control);
  }, 300000);
}
