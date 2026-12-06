import { describe, expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import * as kernel from '../src/unipotent/green/GreenKernel.js';
import { readFixture } from './fixtures/FixtureIO.ts';
import {
  verifyProductLeviCase,
  verifyProductLeviInventory,
} from './fixtures/verify-product-levi.ts';

const fixture = readFixture(
  'product-levi.json',
  new URL('./fixtures/oracles/product-levi.json', import.meta.url),
);

it('records exact whole-product maps, factor controls and native conventions', () => {
  verifyProductLeviInventory(fixture);
});

for (const c of fixture.cases) {
  describe(c.name, () => {
    for (const direction of ['induction', 'restriction'] as const) {
      it(`matches the complete exact ${direction} fixture`, () => {
        verifyProductLeviCase(api, c, direction);
      });
    }
  });
}

it('checks exact adjunction and agreement of both APIs on a standard product Levi', () => {
  const group = api.rootdatum('sp', 6).product(api.rootdatum('gl', 4));
  const roots = [0, 1, 3, 5];
  const induction = api.harishChandraInduction(group, roots);
  const restriction = api.harishChandraRestriction(group, roots);
  expect(api.lusztigInduction(group, roots).scalar).toEqual(induction.scalar);
  expect(api.lusztigRestriction(group, roots).scalar).toEqual(restriction.scalar);
  const a = induction.sourceCharacters.map((_, i) => BigInt((i % 3) - 1));
  const b = induction.targetCharacters.map((_, i) => BigInt((i % 5) - 2));
  const dot = (x: readonly bigint[], y: readonly bigint[]): bigint =>
    x.reduce((s, v, i) => s + v * y[i], 0n);
  expect(dot(induction.apply(a), b)).toBe(dot(a, restriction.apply(b)));
  expect(api.harishChandraInduction(group, [...roots].reverse())).toBe(induction);
});

it('keeps character-only factor maps independent of the Green solver', () => {
  const solve = vi.spyOn(kernel, 'greenFactorization').mockImplementation(() => {
    throw new Error('Green blocked');
  });

  try {
    const group = api
      .rootdatum('spin', 9)
      .product(api.rootdatum('sl', 4))
      .product(api.rootdatum('gl', 2));
    const roots = [0, 1, 2, 4, 6, 7];
    const map = api.harishChandraInduction(group, roots);
    expect(map.sourceCharacters.length).toBeGreaterThan(1);
    expect(api.lusztigInduction(group, roots).scalar).toEqual(map.scalar);
    expect(solve).not.toHaveBeenCalled();
  } finally {
    vi.restoreAllMocks();
  }
});

it('retains the coupled-quotient guard while certifying Frobenius factor orbits', () => {
  const coupled = new api.RootDatum(
    [
      [2, 0, -1],
      [0, 2, -1],
      [0, 0, 1],
    ],
    [
      [1, 0, 0],
      [0, 1, 0],
      [1, 1, 2],
    ],
  );
  const swapped = new api.RootDatumCoset(api.rootdatum('sl', 3).product(api.rootdatum('sl', 3)), [
    [0, 0, 1, 0],
    [0, 0, 0, 1],
    [1, 0, 0, 0],
    [0, 1, 0, 0],
  ]);

  for (const create of [
    api.harishChandraInduction,
    api.harishChandraRestriction,
    api.lusztigInduction,
    api.lusztigRestriction,
  ]) {
    expect(() => create(coupled)).toThrow(/couples components/);
    const map = create(swapped);
    expect(map.group).toBe(swapped.W);
    expect(map.coset).toBe(swapped);
    expect(map.levi.rank).toBe(4);
  }
});

it('projects an interleaved Weyl word without changing its factor products', () => {
  const c = fixture.cases.find((entry) => entry.name === 'gl4-sp4-rational');
  expect(c).toBeDefined();

  if (c === undefined) {
    throw new Error('Missing rational product control');
  }

  const group = new api.RootDatum(c.simpleRoots, c.simpleCoroots, { rank: c.rank });
  const original = api.lusztigInduction(group, c.leviSimpleRoots, c.twistWord);
  const interleaved = [
    c.twistWord[0],
    c.twistWord[4],
    c.twistWord[1],
    c.twistWord[5],
    c.twistWord[2],
    c.twistWord[3],
  ];
  const transported = api.lusztigInduction(group, c.leviSimpleRoots, interleaved);
  expect(transported.scalar).toEqual(original.scalar);
  expect(transported.rowNames).toEqual(original.rowNames);
  expect(transported.leviCoset.F).toEqual(original.leviCoset.F);
  expect(transported.twistWord).toEqual(interleaved);
});

it('validates the global product root frame before selecting factor maps', () => {
  const group = api.rootdatum('gl', 4).product(api.rootdatum('sl', 2));

  for (const roots of [[-1], [4], [0, 0], [NaN], [0.5]]) {
    expect(() => api.harishChandraInduction(group, roots)).toThrow(/Levi indices/);
    expect(() => api.lusztigInduction(group, roots)).toThrow(/Levi indices/);
  }

  expect(() => api.lusztigInduction(group, [0, 2], [1])).toThrow(/normalize/);
  expect(() => api.lusztigInduction(group, [], [4])).toThrow(/twist word/);
});
