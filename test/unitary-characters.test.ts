import { readFixture } from './fixtures/FixtureIO.ts';
import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import * as typeAValues from '../src/unipotent/type-a/TypeAValues.js';
import * as symmetric from '../src/unipotent/classical/characters/SymmetricCharacters.js';
import {
  verifyUnitaryCharacterCase,
  verifyUnitaryCharacterInventory,
} from './fixtures/verify-unitary-characters.ts';
function partitionParts(character: api.UnipotentCharacter): readonly number[] {
  if (character.parameter.kind !== 'partition') {
    throw new Error('Expected a type A partition parameter');
  }

  return character.parameter.parts;
}

const fixture = readFixture('unipotent-characters-unitary.json', new URL('./fixtures/oracles/unipotent-characters-unitary.json', import.meta.url));

it('pins complete unitary characters and distinct actual/almost series', () =>
  verifyUnitaryCharacterInventory(fixture));
for (const entry of fixture.cases) {
  it(`${entry.family}${entry.parameters}: exact labels, degrees, eigenvalues, series and Fourier families`, () =>
    verifyUnitaryCharacterCase(api, entry));
}

it('retains the U10 cuspidal Ennola sign and the 36,5,1 actual series', () => {
  const characters = api.unipotentCharacters(api.rootdatum('u', 10));
  const index = characters.characters.findIndex((c) => partitionParts(c).join(',') === '4,3,2,1');
  const cuspidal = characters.characters[index];
  const split = api.unipotentCharacters(api.rootdatum('gl', 10)).characters[index];
  expect(cuspidal.name).toBe('^2A9');
  expect(cuspidal.degree.evaluate(2)).toEqual(split.degree.evaluate(-2).mul(-1));
  expect(cuspidal.fakeDegree.evaluate(2)).toEqual(split.degree.evaluate(-2));
  expect(cuspidal.frobeniusEigenvalue).toEqual({ order: 2, exponent: 1 });
  expect(characters.harishChandraSeries.map((s) => s.characterIndices.length)).toEqual([36, 5, 1]);
  expect(characters.almostHarishChandraSeries).toHaveLength(1);
  expect(characters.almostHarishChandraSeries[0].characterIndices).toHaveLength(42);
  expect(characters.almostHarishChandraSeries[0].relativeFrobenius).toEqual([
    8, 7, 6, 5, 4, 3, 2, 1, 0,
  ]);
});

it('computes higher-rank standalone data with Green and Weyl character tables blocked', () => {
  vi.spyOn(typeAValues, 'typeAValueData').mockImplementation(() => {
    throw new Error('Green computation blocked');
  });
  vi.spyOn(symmetric, 'symmetricCharacterData').mockImplementation(() => {
    throw new Error('Weyl character table blocked');
  });
  try {
    const input = api.rootdatum('su', 16);
    const characters = api.unipotentCharacters(input);
    expect(characters.coset).toBe(input);
    expect(characters.group).toBe(input.W);
    expect(characters.characters).toHaveLength(231);
    let order = 1n;
    for (let i = 1; i <= 16; i++) {
      order *= BigInt(i);
    }
    expect(
      characters.characters.reduce((sum, c) => {
        const dim = c.fakeDegree.evaluate(-1).toBigInt();
        return sum + dim * dim;
      }, 0n),
    ).toBe(order);
  } finally {
    vi.restoreAllMocks();
  }
});

it('retains coset identity, central Frobenius and paired lattice changes with frozen series', () => {
  const original = api.rootdatum('su', 6);
  const group = original.W.product(api.torus(1));
  const action = Array.from({ length: group.rank }, (_, i) =>
    Array.from({ length: group.rank }, (_, j) => {
      if (i < original.W.rank && j < original.W.rank) {
        return original.F[i][j];
      }
      if (i === j) {
        return -1;
      }
      return 0;
    }),
  );
  const changed = new api.RootDatum(
    group.simpleroots.map((row) =>
      row.map((x, j) => {
        if (j === 0) {
          return x + 2 * row[1];
        }
        return x;
      }),
    ),
    group.simplecoroots.map((row) =>
      row.map((x, j) => {
        if (j === 1) {
          return x - 2 * row[0];
        }
        return x;
      }),
    ),
  );
  const conjugate = action.map((row) =>
    row.map((x, j) => {
      if (j === 0) {
        return x + 2 * row[1];
      }
      return x;
    }),
  );
  conjugate[1] = conjugate[1].map((x, j) => x - 2 * conjugate[0][j]);
  const inputs = [original, api.spets(group, action), api.spets(changed, conjugate)];
  const expected = api.unipotentCharacters(original);
  for (const input of inputs) {
    const record = api.unipotentCharacters(input);
    expect(record.group).toBe(input.W);
    expect(record.coset).toBe(input);
    expect(record).toBe(api.unipotentCharacters(input));
    expect(new api.UnipotentCharacters(input).characters).toEqual(record.characters);
    expect(record).not.toBe(api.unipotentCharacters(input.W));
    expect(record.characters).toEqual(expected.characters);
    expect(record.harishChandraSeries).toEqual(expected.harishChandraSeries);
    expect(record.almostHarishChandraSeries).toEqual(expected.almostHarishChandraSeries);
    for (const series of [...record.harishChandraSeries, ...record.almostHarishChandraSeries]) {
      for (const item of [
        series,
        series.relativeCartan,
        series.levi,
        series.characterIndices,
        series.parameterExponents,
        series.frobeniusEigenvalue,
      ]) {
        expect(Object.isFrozen(item)).toBe(true);
      }
      if (series.relativeFrobenius !== undefined) {
        expect(Object.isFrozen(series.relativeFrobenius)).toBe(true);
      }
    }
  }
});
