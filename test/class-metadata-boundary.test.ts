import { expect, it, vi } from 'vitest';
// Class enumeration must remain usable without the polynomial solver or Weyl tables.
// Fail at those boundaries instead of imposing machine-dependent timing thresholds.
vi.mock('../src/unipotent/green/GreenKernel.js', async (original) => ({
  ...(await original<typeof import('../src/unipotent/green/GreenKernel.js')>()),
  greenFactorization: () => {
    throw new Error('Class metadata requested Green factorization');
  },
}));
vi.mock('../src/unipotent/classical/characters/SignedCharacters.js', async (original) => ({
  ...(await original<typeof import('../src/unipotent/classical/characters/SignedCharacters.js')>()),
  signedCharacterData: () => {
    throw new Error('Class metadata requested a Weyl character table');
  },
}));
vi.mock('../src/unipotent/classical/characters/SymmetricCharacters.js', async (original) => ({
  ...(await original<
    typeof import('../src/unipotent/classical/characters/SymmetricCharacters.js')
  >()),
  symmetricCharacterData: () => {
    throw new Error('Character metadata requested a Weyl character table');
  },
}));

import { rootdatum, unipotentClasses, unipotentCharacters } from '../src/index.js';
it('enumerates classical classes independently of value-table computation', () => {
  for (const group of [
    rootdatum('gl', 9),
    rootdatum('sp', 16),
    rootdatum('psp', 16),
    rootdatum('pso', 13),
    rootdatum('pso', 16),
    rootdatum('spin', 15),
    rootdatum('halfspin', 16),
    rootdatum('spin-', 14),
  ]) {
    expect(unipotentClasses(group).classes.length).toBeGreaterThan(1);
  }
});

it('constructs characteristic-two class and Springer metadata without Weyl matrices', () => {
  for (const group of [rootdatum('spin', 13), rootdatum('sp', 12), rootdatum('halfspin', 16)]) {
    const uc = unipotentClasses(group, 2);
    expect(uc.springerSeries.length).toBeGreaterThan(1);
    expect(uc.closureCovers.length).toBe(uc.classes.length);
  }
});

it('computes rank-general character metadata without Green or Weyl tables', () => {
  const uc = unipotentCharacters(rootdatum('gl', 17));
  expect(uc.characters.length).toBe(297);
  expect(uc.characters[0].degree.evaluate(2).toBigInt()).toBe(2n ** 136n);
  expect(uc.characters.at(-1)?.degree.evaluate(2).toBigInt()).toBe(1n);
  let sum = 0n;

  for (const c of uc.characters) {
    const dimension = BigInt(c.fakeDegree.evaluate(1).toString());
    sum += dimension * dimension;
    expect(c.degree.valuation).toBe(c.a);
    expect(c.degree.degree).toBe(c.A);
  }

  let factorial = 1n;

  for (let i = 2n; i <= 17n; i++) {
    factorial *= i;
  }

  expect(sum).toBe(factorial);
});
