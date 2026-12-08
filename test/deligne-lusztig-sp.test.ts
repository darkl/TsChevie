import { expect, it, vi } from 'vitest';
import * as kernel from '../src/unipotent/green/GreenKernel.js';
import * as signedCharacters from '../src/unipotent/classical/characters/SignedCharacters.js';
import { familyOrdinaryGreenRow } from '../src/unipotent/green/ClassProviders.js';
import { finiteField } from '../src/unipotent/FiniteField.js';
import * as api from '../src/index.js';
import {
  deligneLusztigSpFixture,
  deligneLusztigSpInput,
  verifyDeligneLusztigSpCase,
  verifyExistingSymplecticGreen,
} from './fixtures/verify-deligne-lusztig-sp.ts';

const cases = deligneLusztigSpFixture().cases;
for (const c of cases) {
  it(`matches independent symbolic mixed Deligne-Lusztig flags: ${c.name}`, () => {
    verifyDeligneLusztigSpCase(api, c);
  });
}
for (const c of cases.filter(
  (entry) =>
    entry.fieldSize === 3 &&
    entry.coordinates.every((phase) => phase === '0') &&
    entry.componentIndex === 0,
)) {
  it(`checks the existing Green block against independent flag coefficients: ${c.name}`, () => {
    verifyExistingSymplecticGreen(api, c);
  });
}

for (const c of cases.filter(
  (entry) =>
    entry.dimension === 4 &&
    entry.fieldSize === 3 &&
    entry.componentIndex === 0 &&
    entry.character.every((value) => value === 0) &&
    entry.torusKind !== 'split',
)) {
  it(`retains signed-cycle classes under a nontrivial Weyl conjugation: ${c.name}`, () => {
    let torusWord = [0, 1, 0];
    let torusFrobenius = [
      [0, -1],
      [-1, 0],
    ];
    if (c.torusKind === 'line-parabolic') {
      torusWord = [1, 0, 1];
      torusFrobenius = [
        [1, 0],
        [0, -1],
      ];
    }
    verifyDeligneLusztigSpCase(api, { ...c, torusWord, torusFrobenius });
  });
}

it('resolves a principal B/C row without constructing Weyl tables or Green factors', () => {
  const c = cases[0];
  const { mixed } = deligneLusztigSpInput(api, c);
  const green = vi.spyOn(kernel, 'greenFactorization').mockImplementation((): never => {
    throw new Error('Unexpected Green factorization');
  });
  const weyl = vi.spyOn(signedCharacters, 'signedCharacterData').mockImplementation((): never => {
    throw new Error('Unexpected signed Weyl character table');
  });
  try {
    expect(
      familyOrdinaryGreenRow(mixed.unipotentClasses, [], finiteField(3, 3)),
    ).toBeGreaterThanOrEqual(0);
    expect(green).not.toHaveBeenCalled();
    expect(weyl).not.toHaveBeenCalled();
  } finally {
    green.mockRestore();
    weyl.mockRestore();
  }
});
