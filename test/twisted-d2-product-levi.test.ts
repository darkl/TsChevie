import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import * as direct from '../src/rootdata/DirectFactors.js';
import * as kernel from '../src/unipotent/green/GreenKernel.js';
import { readFixture } from './fixtures/FixtureIO.ts';
import { verifyProductLeviCase } from './fixtures/verify-product-levi.ts';

const fixture = readFixture(
  'product-levi.json',
  new URL('./fixtures/oracles/product-levi.json', import.meta.url),
);

it('pins the three explicit twisted-D2 product forms and their complete exact Levi maps', () => {
  const cases = fixture.cases.filter((c) => c.mode === 'explicit');
  expect(cases.length).toBe(12);
  for (const family of ['pso', 'spin', 'so']) {
    expect(cases.filter((c) => c.name.startsWith(`d2-${family}-sl2-`)).length).toBe(4);
  }
});

for (const family of ['pso', 'spin', 'so']) {
  for (const kind of ['standard', 'full', 'tori', 'rational']) {
    for (const direction of ['induction', 'restriction'] as const) {
      it(`explicit ${family}4minus x SL2 ${kind}: exact ${direction}, labels, lattice and full Frobenius`, () => {
        const entry = fixture.cases.find((c) => c.name === `d2-${family}-sl2-${kind}`);
        if (entry === undefined) {
          throw new Error('Missing exact twisted-D2 product Levi oracle');
        }
        verifyProductLeviCase(api, entry, direction);
      });
    }
  }
}

for (const kind of ['standard', 'full', 'tori', 'rational']) {
  for (const direction of ['induction', 'restriction'] as const) {
    it(`ordinary coupled SO4minus x SL2 ${kind} remains an exact ${direction} control`, () => {
      const entry = fixture.cases.find((c) => c.name === `d2-so-sl2-${kind}`);
      if (entry === undefined) {
        throw new Error('Missing coupled twisted-D2 product control');
      }
      verifyProductLeviCase(api, entry, direction, 'ordinary');
    });
  }
}

for (const family of ['pso-', 'spin-', 'so-'] as const) {
  it(`${family} keeps its two-root orbit as one supplied factor without automatic decomposition or Green tables`, () => {
    const automatic = vi.spyOn(direct, 'directFactors').mockImplementation(() => {
      throw new Error('Automatic factors blocked');
    });
    const green = vi.spyOn(kernel, 'greenFactorization').mockImplementation(() => {
      throw new Error('Green blocked');
    });
    try {
      const first = api.rootdatum(family, 4);
      const input = api.directProduct(first, api.rootdatum('sl', 2));
      const roots = [0, 1];
      const table = api.harishChandraInduction(input, roots);
      const rational = api.lusztigInduction(input, roots);
      expect(table.group).toBe(input.W);
      expect(table.targetCharacters.map((c) => c.name)).toEqual(
        api.unipotentCharacters(input).characters.map((c) => c.name),
      );
      expect(table.targetCharacters.length).toBe(4);
      expect(table.sourceCharacters.length).toBe(2);
      expect(table.coset?.F).toEqual(input.pullback(1).map((row) => row.map(Number)));
      expect(table.coset?.phi.slice(0, input.W.semisimpleRank)).toEqual([1, 0, 2]);
      expect(table.levi.simpleroots).toEqual(roots.map((i) => input.W.simpleroots[i]));
      expect(table.levi.simplecoroots).toEqual(roots.map((i) => input.W.simplecoroots[i]));
      expect(table.levi.rank).toBe(input.W.rank);
      expect(rational.scalar).toEqual(table.scalar);
      expect(rational.coset).toBe(table.coset);
      expect(api.harishChandraInduction(input, roots)).toBe(table);
      expect(automatic).not.toHaveBeenCalled();
      expect(green).not.toHaveBeenCalled();
    } finally {
      vi.restoreAllMocks();
    }
  });
}

for (const family of ['pso-', 'spin-'] as const) {
  it(`${family} explicit grouping agrees with the independently certified ordinary factor orbit`, () => {
    const input = api.directProduct(api.rootdatum(family, 4), api.rootdatum('sl', 2));
    const combined = api.spets(
      input.W,
      input.pullback(1).map((row) => row.map(Number)),
    );
    const explicit = api.harishChandraInduction(input, [0, 1]);
    const ordinary = api.harishChandraInduction(combined, [0, 1]);
    expect(ordinary.scalar).toEqual(explicit.scalar);
    expect(ordinary.coset).toBe(combined);
    expect(ordinary.group).toBe(input.W);
    expect(ordinary.leviCoset?.F).toEqual(explicit.leviCoset?.F);
    expect(api.lusztigInduction(combined, [], [0]).scalar).toEqual(
      api.lusztigInduction(input, [], [0]).scalar,
    );
  });
}

it('retains an independently supplied anisotropic torus and its character label beside the D2 orbit', () => {
  const first = api.rootdatum('spin-', 4);
  const second = api.rootdatum('sl', 2);
  const input = api.directProduct(first, second, api.rootdatum('u', 1));
  const base = api.harishChandraInduction(api.directProduct(first, second), [0, 1]);
  const table = api.harishChandraInduction(input, [0, 1]);
  expect(table.scalar).toEqual(base.scalar);
  expect(table.group).toBe(input.W);
  expect(table.coset?.F).toEqual(input.pullback(1).map((row) => row.map(Number)));
  expect(table.levi.rank).toBe(4);
  expect(table.targetCharacters.map((c) => c.name)).toEqual(
    api.unipotentCharacters(input).characters.map((c) => c.name),
  );
  expect(
    table.targetCharacters.every(
      (c) => c.parameter.kind === 'product' && c.parameter.factors.length === 3,
    ),
  ).toBe(true);
});
