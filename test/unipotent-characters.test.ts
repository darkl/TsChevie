import type { OracleFixtureMap } from './fixtures/OracleFixtureTypes.ts';
import { readFixture } from './fixtures/FixtureIO.ts';
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import * as api from '../src/index.js';
import { canonicalPolynomial } from './fixtures/canonical.ts';
import {
  verifyCharacterCase,
  verifyCharacterInventory,
} from './fixtures/verify-unipotent-characters.ts';

function partitionParts(character: api.UnipotentCharacter): readonly number[] {
  if (character.parameter.kind !== 'partition') {
    throw new Error('Expected a type A partition parameter');
  }

  return character.parameter.parts;
}

const fixture = readFixture('unipotent-characters-a.json', new URL('./fixtures/oracles/unipotent-characters-a.json', import.meta.url));

it('pins the full exact type A character matrix', () => {
  verifyCharacterInventory(fixture);
  expect(fixture.cases.reduce((sum, entry) => sum + entry.characters.length, 0)).toBe(635);
});

for (const entry of fixture.cases) {
  it(`${entry.family} ${entry.parameters.join(',')}: exact character metadata and coefficients`, () => {
    verifyCharacterCase(api, entry);
  });
}

it('retains the input datum and reuses the Coxeter adjoint cache', () => {
  const W = new api.Coxeter('A', 3);
  const uc = api.unipotentCharacters(W);
  expect(uc).toBe(api.unipotentCharacters(W.datum));
  expect(new api.UnipotentCharacters(W).characters).toEqual(uc.characters);
  expect(new api.UnipotentCharacters(W.datum).group).toBe(W.datum);
});

it('agrees with existing type A value degrees at the identity', () => {
  for (const n of [2, 3, 4, 6]) {
    const G = api.rootdatum('gl', n);
    const uc = api.unipotentCharacters(G);
    const table = api.unipotentValues(G);
    expect(uc.characters.map((c) => partitionParts(c))).toEqual(table.rowPartitions);

    for (let i = 0; i < uc.characters.length; i++) {
      expect(canonicalPolynomial(uc.characters[i].degree)).toEqual(
        canonicalPolynomial(table.scalar[i][0]),
      );
    }
  }
});

it('preserves the type A data for isogenies, central tori and paired lattice shears', () => {
  const group = api.rootdatum('slmod', 6, 3);
  const extended = group.product(api.torus(2));
  const shear = new api.RootDatum(
    group.simpleroots.map((row) => row.map((x, i) => (i === 1 ? x + row[0] : x))),
    group.simplecoroots.map((row) => row.map((x, i) => (i === 0 ? x - row[1] : x))),
  );

  for (const form of [group, extended, shear, api.rootdatum('gl', 6), api.rootdatum('pgl', 6)]) {
    const uc = api.unipotentCharacters(form);
    expect(uc.group).toBe(form);
    expect(uc.characters).toEqual(api.unipotentCharacters(group).characters);
    expect(uc.harishChandraSeries).toEqual(api.unipotentCharacters(group).harishChandraSeries);
    expect(uc.families).toEqual(api.unipotentCharacters(group).families);
  }
});

it('retains exact large degrees, canonical multidigit labels and immutable metadata', () => {
  const uc = api.unipotentCharacters(api.rootdatum('gl', 12));
  expect(uc.characters[0].degree.evaluate(2).toBigInt()).toBe(2n ** 66n);
  expect(uc.characters.at(-1)?.name).toBe('(12)');
  expect(uc.characters.find((c) => partitionParts(c).join(',') === '10,2')?.name).toBe('(10,2)');
  const series = uc.harishChandraSeries[0];

  for (const value of [
    series,
    series.characterIndices,
    series.parameterExponents,
    series.relativeCartan,
    series.relativeCartan[0],
    series.levi,
    uc.families[0].labels,
  ]) {
    expect(Object.isFrozen(value)).toBe(true);
  }

  expect(Reflect.set(uc.characters[0], 'a', 0)).toBe(false);
  expect(Reflect.set(partitionParts(uc.characters[0]), '0', 12)).toBe(false);
});

it('keeps unsupported character families and Frobenius inputs explicit', () => {
  for (const group of [api.rootdatum('G2')]) {
    expect(() => api.unipotentCharacters(group)).toThrow(/split type A/);
  }

  expect(
    api.unipotentCharacters(api.rootdatum('sl', 2).product(api.rootdatum('sl', 2))).characters,
  ).toHaveLength(4);
  expect(() => api.unipotentCharacters(api.rootdatum('so', 4))).toThrow(/integral lattice factors/);

  const unitary = api.rootdatum('2A', 3);
  expect(api.unipotentCharacters(unitary).coset).toBe(unitary);
  expect(api.unipotentCharacters(unitary).characters).toHaveLength(5);
});
