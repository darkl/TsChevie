import { readFixture } from './fixtures/FixtureIO.ts';
import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import * as kernel from '../src/unipotent/green/GreenKernel.js';
import * as weyl from '../src/unipotent/exceptional/ReeF4Characters.js';
import { ReeF4UnipotentFamily } from '../src/unipotent/exceptional/ReeF4Provider.js';
import {
  canonicalReeCharacterPolynomial,
  verifyReeCharacterInventory,
  verifyReeCharacterCase,
} from './fixtures/verify-ree-f4-characters.ts';

const fixture = readFixture('ree-f4-characters.json', new URL('./fixtures/oracles/ree-f4-characters.json', import.meta.url));

it('pins all21 exact Ree records, actual versus almost induction, and the full-group GAP boundary', () =>
  verifyReeCharacterInventory(fixture));

for (const entry of fixture.cases) {
  it(`Ree catalog ${entry.frame} roots=${entry.permutation}: full coefficients and series`, () =>
    verifyReeCharacterCase(api, entry));
}

it('constructs the standalone catalog independently of class metadata, Weyl tables and Green factors', () => {
  const blocked = () => {
    throw new Error('Table construction blocked');
  };
  vi.spyOn(kernel, 'greenFactorization').mockImplementation(blocked);
  vi.spyOn(weyl, 'reeF4CharacterData').mockImplementation(blocked);
  vi.spyOn(ReeF4UnipotentFamily.prototype, 'valueProvider').mockImplementation(blocked);
  vi.spyOn(ReeF4UnipotentFamily.prototype, 'classMetadataAt').mockImplementation(blocked);
  try {
    const input = new api.ReeFrobenius();
    const data = api.unipotentCharacters(input);
    expect(data.characters).toHaveLength(21);
    expect(data.group).toBe(input.W);
    expect(new api.ExactUnipotentCharacters(input).characters).toBe(data.characters);
    expect(data.frobeniusIsogeny).toBe(input);
    expect(data.harishChandraSeries.map((s) => s.characterIndices.length)).toEqual([
      7,
      2,
      2,
      ...Array(10).fill(1),
    ]);
    expect(data.almostHarishChandraSeries.map((s) => s.characterIndices.length)).toEqual([
      11,
      3,
      ...Array(7).fill(1),
    ]);
  } finally {
    vi.restoreAllMocks();
  }
});

it('compares equivalent half-power expressions after exact coefficient normalization', () => {
  const a = ['1/2', '0', '0', '0', '0', '0', '0', '0'] as const;
  const b = ['2/-4', '0', '0', '0', '0', '0', '0', '0'] as const;
  const c = ['0', '0', '2/4', '0', '0', '0', '0', '0'] as const;
  expect(
    canonicalReeCharacterPolynomial(api, [
      [3, a],
      [-1, c],
      [3, b],
    ]),
  ).toEqual([[-1, ['0', '0', '1/2', '0', '0', '0', '0', '0']]]);
});
