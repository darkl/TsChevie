import {requiredFixture} from './fixtures/FixtureIO.ts';
import type { OracleFixtureMap } from './fixtures/OracleFixtureTypes.ts';
import { readFixture } from './fixtures/FixtureIO.ts';
import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import { blockDiagonal, identity, multiply } from '../src/algebra/Matrix.js';
import { evenSignedImageWord } from '../src/unipotent/type-d/EvenSignedWords.js';
import * as green from '../src/unipotent/green/GreenKernel.js';
import * as icc from '../src/unipotent/green/ICCTable.js';
import * as api from '../src/index.js';
import { canonicalPolynomial } from './fixtures/canonical.ts';
import {
  verifyTwistedDLusztigCase,
  verifyTwistedDLusztigInventory,
} from './fixtures/verify-lusztig-twisted-d.ts';

const fixture = readFixture('lusztig-twisted-d.json', new URL('./fixtures/oracles/lusztig-twisted-d.json', import.meta.url));

it('pins nonsplit tori, genuine non-torus Levis and compatible integral forms', () => {
  verifyTwistedDLusztigInventory(fixture);
});

for (const c of fixture.cases) {
  it(`${c.family}${c.parameters[0]} roots=${c.leviSimpleRoots} word=${c.twistWord} graph=${c.variant}/${c.orientation} frame=${c.permutation ?? 'standard'}`, () => {
    verifyTwistedDLusztigCase(api, c);
  }, 20_000);
}

const parabolics = readFixture('harish-chandra-twisted-d.json', new URL('./fixtures/oracles/harish-chandra-twisted-d.json', import.meta.url));

for (const c of parabolics.cases) {
  it(`agrees with the standard rational parabolic ${c.family}${c.parameters[0]} roots=${c.leviSimpleRoots} graph=${c.variant}/${c.orientation} frame=${c.permutation ?? 'standard'}`, () => {
    const group = new api.RootDatum(c.simpleRoots, c.simpleCoroots, { rank: c.rank });
    const input = new api.RootDatumCoset(group, c.F);
    const induction = api.lusztigInduction(input, c.leviSimpleRoots);
    const hc = api.harishChandraInduction(input, c.leviSimpleRoots);
    expect(induction.scalar).toEqual(hc.scalar);
    expect(induction.columnNames).toEqual(hc.columnNames);
    expect(induction.sourceCharacters.map((x) => canonicalPolynomial(x.degree))).toEqual(
      hc.sourceCharacters.map((x) => canonicalPolynomial(x.degree)),
    );
    expect(induction.degreeIndex.equals(hc.parabolicIndex)).toBe(true);
    expect(induction.levi.simpleroots).toEqual(hc.levi.simpleroots);
    expect(induction.levi.simplecoroots).toEqual(hc.levi.simplecoroots);
    expect(induction.leviCoset.F).toEqual(hc.leviCoset!.F);
    expect(api.lusztigRestriction(input, c.leviSimpleRoots).scalar).toEqual(
      api.harishChandraRestriction(input, c.leviSimpleRoots).scalar,
    );
  }, 30_000);
}

it('checks the held-out negative seven-cycle torus degree and Deligne-Lusztig norm', () => {
  const input = api.rootdatum('spin-', 14);
  const word = evenSignedImageWord([2, 3, 4, 5, 6, 7, 1]).map(
    (i) => input.W.components[0].indices[i],
  );
  const table = api.lusztigInduction(input, [], word);
  const degree = Array.from({ length: 6 }, (_, i) => 2 * (i + 1)).reduce(
    (product, power) => product.mul(api.q.pow(power).sub(1)),
    new api.LaurentPolynomial([1n]),
  );
  expect(table.degreeIndex.equals(degree)).toBe(true);
  expect(table.scalar[0].reduce((sum, value) => sum + value * value, 0n)).toBe(7n);
  expect(table.factors).toEqual([
    { blocks: [0, 1, 2, 3, 4, 5, 6], size: 1, extensionDegree: 7, unitary: true },
  ]);
});

it('keeps the full central action, actual lattices and normalization while value tables stay lazy', () => {
  const solve = vi.spyOn(green, 'greenFactorization').mockImplementation(() => {
    throw new Error('Green blocked');
  });
  const factor = vi.spyOn(icc, 'exactICCSeriesData').mockImplementation(() => {
    throw new Error('ICC blocked');
  });

  try {
    for (const c of fixture.cases.filter(
      (c) => c.classicalRank === 4 && ['so-', 'spin-', 'gspin-'].includes(c.family),
    )) {
      const base = new api.RootDatum(c.simpleRoots, c.simpleCoroots, { rank: c.rank });
      const group = base.product(api.torus(2));
      const F = blockDiagonal(c.F, [
        [0, -1],
        [1, 0],
      ]);
      const input = new api.RootDatumCoset(group, F);
      const table = api.lusztigInduction(input, c.leviSimpleRoots, c.twistWord);
      const twist = c.twistWord.reduce(
        (action, root) => multiply(action, group.reflectionMatrices[root]),
        identity(group.rank),
      );
      const normalized = new api.RootDatumCoset(table.levi, multiply(twist, F));
      expect(input.order).toBe(4);
      expect(table.coset).toBe(input);
      expect(table.group).toBe(group);
      expect(table.levi.rank).toBe(group.rank);
      expect(table.leviCoset.F).toEqual(normalized.F);
      expect(table.scalar).toEqual(
        api.lusztigInduction(new api.RootDatumCoset(base, c.F), c.leviSimpleRoots, c.twistWord)
          .scalar,
      );
      const inner = api.lusztigInduction(input, c.leviSimpleRoots, [
        c.leviSimpleRoots[0],
        ...c.twistWord,
      ]);
      expect(inner.scalar).toEqual(table.scalar);
      expect(inner.leviCoset.F).toEqual(table.leviCoset.F);
      expect(api.lusztigInduction(input, [...c.leviSimpleRoots].reverse(), c.twistWord)).toBe(
        table,
      );
      expect(Object.isFrozen(table.chain)).toBe(true);
      expect(Object.isFrozen(table.factors) && table.factors.every(Object.isFrozen)).toBe(true);
    }

    expect(solve).not.toHaveBeenCalled();
    expect(factor).not.toHaveBeenCalled();
  } finally {
    vi.restoreAllMocks();
  }
}, 60000);

it('rejects rational twists that do not preserve the selected root system', () => {
  const input = api.rootdatum('spin-', 12);
  expect(() => api.lusztigInduction(input, [0, 1, 2, 3], [4])).toThrow(/preserve.*roots/);
});

it('retains the negative cuspidal D4 phase in a rational Levi tensor product', () => {
  const c = requiredFixture(fixture.cases.find(
    (entry) => entry.family === 'spin-' && entry.classicalRank === 4 && !entry.classicalTwisted,
  ));
  const group = new api.RootDatum(c.simpleRoots, c.simpleCoroots, { rank: c.rank });
  const table = api.lusztigInduction(
    new api.RootDatumCoset(group, c.F),
    c.leviSimpleRoots,
    c.twistWord,
  );
  const source = table.sourceCharacters.find((character) => {
    const parameter = character.parameter;
    return (
      parameter.kind === 'product' &&
      parameter.factors[0].kind === 'symbol' &&
      parameter.factors[0].symbol.defect === 4
    );
  });
  expect(source!.frobeniusEigenvalue).toEqual({ order: 2, exponent: 1 });
});
