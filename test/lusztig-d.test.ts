import {requiredFixture} from './fixtures/FixtureIO.ts';
import { readFixture } from './fixtures/FixtureIO.ts';
import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import * as green from '../src/unipotent/green/GreenKernel.js';
import * as icc from '../src/unipotent/green/ICCTable.js';
import { blockDiagonal, identity, multiply } from '../src/algebra/Matrix.js';
import { symbolBipartition } from '../src/unipotent/levi/shared/ClassicalLeviCharacters.js';
import { evenSignedParameters } from '../src/unipotent/classical/characters/ClassicalSymbols.js';
import {
  evenSignedClassWord,
  evenSignedImageWord,
  evenSignedWordImage,
} from '../src/unipotent/type-d/EvenSignedWords.js';
import * as api from '../src/index.js';
import { verifyDLusztigCase, verifyDLusztigInventory } from './fixtures/verify-lusztig-d.ts';

const fixture = readFixture('lusztig-d.json', new URL('./fixtures/oracles/lusztig-d.json', import.meta.url));
it('pins complete exact D rational-Levi maps and actual Frobenius data', () =>
  verifyDLusztigInventory(fixture));
for (const c of fixture.cases) {
  it(
    `${c.family}${c.parameters} roots=${c.leviSimpleRoots} image=${c.signedImage} frame=${c.orientation}/${c.permutation ?? 'standard'}`,
    () => verifyDLusztigCase(api, c),
    30_000,
  );
}

it('agrees with Harish-Chandra maps on every checked standard split D Levi', () => {
  const hc = readFixture('harish-chandra-d.json', new URL('./fixtures/oracles/harish-chandra-d.json', import.meta.url));
  for (const c of hc.cases) {
    const group = new api.RootDatum(c.simpleRoots, c.simpleCoroots, { rank: c.rank });
    const actual = api.lusztigInduction(group, c.leviSimpleRoots);
    const expected = api.harishChandraInduction(group, c.leviSimpleRoots);
    expect(actual.scalar).toEqual(expected.scalar);
    expect(actual.rowNames).toEqual(expected.rowNames);
    expect(actual.columnNames).toEqual(expected.columnNames);
    expect(actual.degreeIndex.equals(expected.parabolicIndex)).toBe(true);
    expect(api.lusztigRestriction(group, c.leviSimpleRoots).scalar).toEqual(
      api.harishChandraRestriction(group, c.leviSimpleRoots).scalar,
    );
  }
}, 30_000);

it('checks the degenerate D4 torus differences independently of the constituent names', () => {
  const group = api.rootdatum('so', 8);
  const chain = group.components[0].indices;
  const end = api.harishChandraInduction(group, chain.slice(1));
  const trivial = end.sourceCharacters.findIndex((c) =>
    c.degree.equals(new api.LaurentPolynomial([1n])),
  );
  const pair = end.targetCharacters.flatMap((character, i) => {
    if (
      character.parameter.kind !== 'symbol' ||
      character.parameter.symbol.degeneracy === undefined
    ) {
      return [];
    }
    const bp = symbolBipartition(character.parameter.symbol);
    if (JSON.stringify(bp) === '[[2],[2]]') {
      return [i];
    }
    return [];
  });
  expect(pair).toHaveLength(2);
  const plus = pair.find((i) => end.scalar[trivial][i] === 1n)!;
  const minus = pair.find((i) => i !== plus)!;
  for (const [image, difference] of [
    [[2, 3, 4, 1], 2n],
    [[-2, 3, 4, -1], -2n],
    [[2, 1, 4, 3], 4n],
    [[-2, -1, 4, 3], -4n],
  ] as const) {
    const word = evenSignedImageWord(image).map((i) => chain[i]);
    const table = api.lusztigInduction(group, [], word);
    expect(table.scalar[0][plus] - table.scalar[0][minus]).toBe(difference);
  }
});

it('round-trips every signed D class representative through rank eight', () => {
  for (let rank = 2; rank <= 8; rank++) {
    for (const parameter of evenSignedParameters(rank).classes) {
      const image = evenSignedWordImage(rank, evenSignedClassWord(parameter));
      expect(evenSignedWordImage(rank, evenSignedImageWord(image))).toEqual(image);
    }
  }
  for (const image of [
    [-1, 2, 3],
    [1, 1],
    [0, 2],
    [1, 3],
    [1, NaN],
  ] as const) {
    expect(() => evenSignedImageWord(image)).toThrow(/even signed/);
  }
});

it('retains Spin lattices, full central Frobenius, normalization and cached identities', () => {
  const c = requiredFixture(fixture.cases.find(
    (c) => c.family === 'spin' && c.classicalTwisted && c.classicalRank === 4,
  ));
  const base = new api.RootDatum(c.simpleRoots, c.simpleCoroots, { rank: c.rank });
  const group = base.product(api.torus(2));
  const action = blockDiagonal(identity(base.rank), [
    [0, -1],
    [1, 0],
  ]);
  const input = new api.RootDatumCoset(group, action);
  const table = api.lusztigInduction(input, c.leviSimpleRoots, c.twistWord);
  const twist = c.twistWord.reduce(
    (m, i) => multiply(m, group.reflectionMatrices[i]),
    identity(group.rank),
  );
  const normalized = new api.RootDatumCoset(table.levi, multiply(twist, action));
  expect(table.group).toBe(group);
  expect(table.coset).toBe(input);
  expect(table.levi.rank).toBe(group.rank);
  expect(table.leviCoset.F).toEqual(normalized.F);
  expect(table.scalar).toEqual(api.lusztigInduction(base, c.leviSimpleRoots, c.twistWord).scalar);
  const inner = api.lusztigInduction(input, c.leviSimpleRoots, [
    c.leviSimpleRoots[0],
    ...c.twistWord,
  ]);
  expect(inner.scalar).toEqual(table.scalar);
  expect(inner.leviCoset.F).toEqual(table.leviCoset.F);
  expect(api.lusztigInduction(input, [...c.leviSimpleRoots].reverse(), c.twistWord)).toBe(table);
  expect(Reflect.set(table.classicalRoots!, '0', -1)).toBe(false);
});

it('checks a held-out rank-nine torus using standalone data', () => {
  const kernel = vi.spyOn(green, 'greenFactorization').mockImplementation(() => {
    throw new Error('Green blocked');
  });
  const factor = vi.spyOn(icc, 'exactICCSeriesData').mockImplementation(() => {
    throw new Error('ICC blocked');
  });
  try {
    const group = api.rootdatum('spin', 18);
    const word = evenSignedImageWord([2, 3, 4, 5, 6, 7, 8, 9, 1]).map(
      (i) => group.components[0].indices[i],
    );
    const table = api.lusztigInduction(group, [], word);
    expect(table.scalar).toHaveLength(1);
    expect(table.scalar[0].reduce((sum, v) => sum + v * v, 0n)).toBe(9n);
    expect(table.degreeIndex).toEqual(
      group.degrees
        .reduce((p, d) => p.mul(api.q.pow(d).sub(1)), new api.LaurentPolynomial([1n]))
        .divExact(api.q.pow(9).sub(1)),
    );
    expect(kernel).not.toHaveBeenCalled();
    expect(factor).not.toHaveBeenCalled();
  } finally {
    vi.restoreAllMocks();
  }
}, 30_000);

it('rejects nonnormalizing twists and preserves the Coxeter facade', () => {
  const group = api.rootdatum('spin', 12);
  expect(() => api.lusztigInduction(group, [0, 1, 2, 3], [4])).toThrow(/preserve.*roots/);
  const twisted = api.rootdatum('2D', 4);
  expect(api.lusztigInduction(twisted).scalar).toEqual(api.harishChandraInduction(twisted).scalar);
  const W = new api.Coxeter('D', 4);
  expect(api.lusztigInduction(W, [], [0, 1])).toBe(api.lusztigInduction(W.datum, [], [0, 1]));
});
