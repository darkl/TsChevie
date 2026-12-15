import { expect, it } from 'vitest';
import * as api from '../src/index.js';
import { twistedDCharacterData } from '../src/unipotent/type-d/TwistedDCharacters.js';
import { twistedDSymbols } from '../src/unipotent/type-d/TwistedDSymbols.js';
import { readFixture, requiredFixture } from './fixtures/FixtureIO.ts';
import {
  higherGreenFixture,
  verifyHigherCertificate,
  verifyHigherInventory,
} from './fixtures/verify-even-twisted-d-higher.ts';
import { verifyEvenTwistedDCase } from './fixtures/verify-even-twisted-d-values.ts';
const fixture = readFixture(
  'even-twisted-d-higher.json',
  new URL('./fixtures/oracles/even-twisted-d-higher.json', import.meta.url),
);

const originalGreen = readFixture(
  'twisted-d-values.json',
  new URL('./fixtures/oracles/twisted-d-values.json', import.meta.url),
);

const green = higherGreenFixture(fixture, originalGreen);

it('pins complete exact reconstructions and Hecke row associations at ranks six and seven', () => {
  verifyHigherInventory(fixture, originalGreen);

  for (const entry of fixture.cases) {
    expect(
      entry.heckeCharacterParameters.map((pair) =>
        api.ClassicalSymbol.fromBipartition([pair[0], pair[1]], 2).toJSON(),
      ),
    ).toEqual(entry.unipotentSymbols);
  }
}, 120000);

it('matches the complete rank-seven preferred extensions and actual/almost Fourier bases', () => {
  const expected = fixture.symbolInputs[0];
  const weyl = twistedDCharacterData(7);
  const symbols = twistedDSymbols(7);
  expect(weyl.classParameters).toEqual(expected.weylClassParameters);
  expect(weyl.characterParameters).toEqual(expected.weylCharacterParameters);
  expect(weyl.characters.map((row) => row.map(String))).toEqual(expected.weylCharacters);
  expect(weyl.classSizes.map(String)).toEqual(expected.weylClassSizes);
  expect(symbols.symbols.map((s) => s.toJSON())).toEqual(expected.symbols);
  expect(symbols.almostSymbols).toEqual(expected.almostSymbols);
  expect(symbols.almostSeries).toEqual(expected.almostSeries);
  expect(symbols.fourier.map((row) => row.map(String))).toEqual(expected.fourier);
});

for (const entry of fixture.cases) {
  it(`certifies all ${entry.nonuniform.length} rank-${entry.rank} signs with the shared affine trace reduction`, () => {
    const result = verifyHigherCertificate(entry);
    expect(result.normalization).toEqual(Array<number>(entry.nonuniform.length).fill(1));
    expect(result.excluded).toBe(2 ** entry.nonuniform.length - 2);
    expect(result.traceForms).toBeLessThan(Number(requiredFixture(result.excluded)));
  });

  for (const control of entry.controls) {
    it(`${control.family}${control.dimension} p=2: complete public unipotent coefficients, both column bases and recomposition`, () => {
      verifyEvenTwistedDCase(api, entry, green, control);
    }, 120000);
  }
}

it('rejects a corrupted rank-seven symbolic witness', () => {
  const entry = structuredClone(fixture.cases[1]);
  entry.negativeWitnesses[0].polynomial = [];
  expect(() => verifyHigherCertificate(entry)).toThrow();
});

it('keeps uncertified higher nonuniform blocks explicit', () => {
  const group = api.rootdatum('pso-', 32);
  const classes = api.unipotentClasses(group, 2);
  expect(classes.springerSeries[1].relativeRank).toBe(12);
  expect(classes.springerSeries[1].localSystems).toHaveLength(1165);
  const cuspidal = classes.springerSeries[2];
  expect(cuspidal.relativeRank).toBe(0);
  expect(cuspidal.localSystems).toHaveLength(1);
  expect(classes.classes[cuspidal.localSystems[0][0]].partition).toEqual([14, 10, 6, 2]);
  expect(() => api.unipotentValues(classes)).toThrow(/normalized cuspidal source of rank 16/);
  expect(() => api.unipotentValues(group, 4)).toThrow(/normalized cuspidal source of rank 16/);
}, 60000);
