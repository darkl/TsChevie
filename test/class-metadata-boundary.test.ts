import { expect, it, vi } from 'vitest';
// Class enumeration must remain usable without the polynomial solver or Weyl tables.
// Fail at those boundaries instead of imposing machine-dependent timing thresholds.
vi.mock('../src/unipotent/GreenKernel.js', async (original) => ({
  ...(await original<typeof import('../src/unipotent/GreenKernel.js')>()),
  greenFactorization: () => {
    throw new Error('Class metadata requested Green factorization');
  },
}));
vi.mock('../src/unipotent/SignedCharacters.js', async (original) => ({
  ...(await original<typeof import('../src/unipotent/SignedCharacters.js')>()),
  signedCharacterData: () => {
    throw new Error('Class metadata requested a Weyl character table');
  },
}));
import { rootdatum, unipotentClasses } from '../src/index.js';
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
  ])
    expect(unipotentClasses(group).classes.length).toBeGreaterThan(1);
});

it('constructs characteristic-two class and Springer metadata without Weyl matrices', () => {
  for (const group of [rootdatum('spin', 13), rootdatum('sp', 12), rootdatum('halfspin', 16)]) {
    const uc = unipotentClasses(group, 2);
    expect(uc.springerSeries.length).toBeGreaterThan(1);
    expect(uc.closureCovers.length).toBe(uc.classes.length);
  }
});
