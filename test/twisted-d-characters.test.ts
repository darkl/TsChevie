import {requiredFixture} from './fixtures/FixtureIO.ts';
import { readFixture } from './fixtures/FixtureIO.ts';
import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import * as weyl from '../src/unipotent/type-d/TwistedDCharacters.js';
import * as signed from '../src/unipotent/classical/characters/SignedCharacters.js';
import * as symbols from '../src/unipotent/type-d/TwistedDSymbols.js';
import { canonicalPolynomial } from './fixtures/canonical.ts';
import { polynomialCombination } from '../src/unipotent/green/GreenKernel.js';
import * as springer from '../src/unipotent/green/SpringerGreen.js';
import {
  verifyTwistedDCharacterInventory,
  verifyTwistedDCharacterCase,
} from './fixtures/verify-twisted-d-characters.ts';

const fixture = readFixture('unipotent-characters-twisted-d.json', new URL('./fixtures/oracles/unipotent-characters-twisted-d.json', import.meta.url));
it('pins complete exact order-two D metadata, actual/almost series and root data', () =>
  verifyTwistedDCharacterInventory(fixture));
for (const entry of fixture.cases) {
  it(`${entry.family}${entry.parameters} ${entry.variant} orientation=${entry.orientation}: exact degrees, labels, series and Fourier families`, () =>
    verifyTwistedDCharacterCase(api, entry));
}

it('keeps the rank-nine actual cuspidal series distinct from the almost series', () => {
  const data = api.unipotentCharacters(api.rootdatum('spin-', 18));
  expect(data.harishChandraSeries.map((s) => s.characterIndices.length)).toEqual([185, 1]);
  expect(data.almostHarishChandraSeries.map((s) => s.characterIndices.length)).toEqual([150, 36]);
  expect(data.characters.at(-1)?.frobeniusEigenvalue).toEqual({ order: 1, exponent: 0 });
  expect(data.characters.at(-1)?.name).toBe('^2D9');
  expect(data.families.some((f) => f.characterIndices.length === 16)).toBe(true);
});

it('constructs higher-rank twisted metadata with Weyl and Green table builders blocked', () => {
  vi.spyOn(weyl, 'twistedDCharacterData').mockImplementation(() => {
    throw new Error('Twisted Weyl table blocked');
  });
  vi.spyOn(signed, 'signedCharacterData').mockImplementation(() => {
    throw new Error('Signed Weyl table blocked');
  });
  vi.spyOn(symbols, 'twistedDSymbols').mockImplementation(() => {
    throw new Error('Global Fourier expansion blocked');
  });
  vi.spyOn(springer, 'springerGreenBlock').mockImplementation(() => {
    throw new Error('Green solver blocked');
  });
  try {
    const input = api.rootdatum('so-', 20);
    const data = api.unipotentCharacters(input);
    expect(data.coset).toBe(input);
    expect(data.harishChandraSeries.map((s) => s.relativeRank)).toEqual([9, 1]);
    expect(data.almostHarishChandraSeries.map((s) => s.relativeRank)).toEqual([10, 6]);
  } finally {
    vi.restoreAllMocks();
  }
});

it('retains the exact oriented almost symbols and sparse family blocks from the source', () => {
  for (const rank of [4, 5, 6, 7, 8, 9]) {
    const entry = requiredFixture(fixture.cases.find(
      (c: { family: string; rank: number; variant: string }) =>
        c.family === 'pso-' && c.rank === rank && c.variant === 'standard',
    ));
    const basis = symbols.twistedDCharacterBasis(rank);
    expect(basis.almostSymbols).toEqual(entry.sourceAlmostSymbols);
    expect(basis.almostSeries).toEqual(
      entry.almostHarishChandraSeries.map(
        (s: { characterIndices: number[] }) => s.characterIndices,
      ),
    );
    expect(basis.families.map((f) => f.characterIndices)).toEqual(
      entry.families.map((f: { characterIndices: number[] }) => f.characterIndices),
    );
    expect(Object.isFrozen(basis) && Object.isFrozen(basis.families)).toBe(true);
    for (const family of basis.families) {
      expect(Object.isFrozen(family.entries) && Object.isFrozen(family.singles)).toBe(true);
    }
  }
});

it('uses the transposed family transform for the nonsymmetric rank-nine Fourier family', () => {
  const data = api.unipotentCharacters(api.rootdatum('pso-', 18));
  const family = data.families.find((f) => f.name === '012345');
  expect(family).toBeDefined();
  if (family === undefined) {
    throw new Error('Expected the six-single family');
  }
  expect(family.characterIndices).toHaveLength(16);
  expect(family.fourier).not.toEqual(
    family.fourier[0].map((_, j) => family.fourier.map((row) => row[j])),
  );
  for (const [j, index] of family.characterIndices.entries()) {
    const degree = polynomialCombination(
      family.characterIndices.map(
        (row, i) => [data.characters[row].fakeDegree, family.fourier[i][j]] as const,
      ),
    );
    expect(canonicalPolynomial(degree)).toEqual(canonicalPolynomial(data.characters[index].degree));
  }
  const nonprincipal = data.almostHarishChandraSeries.slice(1).flatMap((s) => s.characterIndices);
  expect(nonprincipal).toHaveLength(36);
  expect(nonprincipal.every((i) => data.characters[i].fakeDegree.isZero)).toBe(true);
  expect(
    data.characters.some((c) =>
      canonicalPolynomial(c.fakeDegree).some((term: [number, string, string]) =>
        term[1].startsWith('-'),
      ),
    ),
  ).toBe(true);
});

it('retains the full central Frobenius independently of the diagram involution', () => {
  const group = api.rootdatum('spin', 12).product(api.torus(1));
  const standard = api.rootdatum('spin-', 12);
  const F = Array.from({ length: group.rank }, (_, i) =>
    Array.from({ length: group.rank }, (_, j) => {
      if (i < standard.W.rank && j < standard.W.rank) {
        return standard.F[i][j];
      }
      if (i === j) {
        return -1;
      }
      return 0;
    }),
  );
  const input = api.spets(group, F);
  const data = api.unipotentCharacters(input);
  const expected = api.unipotentCharacters(standard);
  expect(data.group).toBe(group);
  expect(data.coset).toBe(input);
  expect(data.coset?.F).toEqual(F);
  expect(data.characters).toEqual(expected.characters);
  expect(data.harishChandraSeries).toEqual(expected.harishChandraSeries);
  expect(data.almostHarishChandraSeries).toEqual(expected.almostHarishChandraSeries);
});

it('transports twisted cuspidal Levis under a permutation of the input roots', () => {
  const original = api.rootdatum('spin-', 12);
  const permutation = [5, 4, 3, 2, 1, 0];
  const changed = new api.RootDatum(
    permutation.map((i) => original.W.simpleroots[i]),
    permutation.map((i) => original.W.simplecoroots[i]),
  );
  const input = api.spets(changed, original.F);
  const expected = api.unipotentCharacters(original);
  const actual = api.unipotentCharacters(input);
  expect(actual.coset).toBe(input);
  expect(actual.characters).toEqual(expected.characters);
  // Canonical root recognition may exchange the two fork nodes. The Levi
  // subgroup must still use exactly the transported input simple roots.
  expect([...actual.almostHarishChandraSeries[1].levi].sort((a, b) => a - b)).toEqual(
    expected.almostHarishChandraSeries[1].levi
      .map((i) => permutation.indexOf(i))
      .sort((a, b) => a - b),
  );
});

it('agrees coefficient by coefficient with the odd-characteristic twisted identity value column', () => {
  const input = api.rootdatum('so-', 8);
  const data = api.unipotentCharacters(input);
  const values = api.unipotentValues(input);
  const identity = values.classes.findIndex(([c]) =>
    values.uc.classes[c].partition.every((x) => x === 1),
  );
  expect(identity).toBeGreaterThanOrEqual(0);
  expect(
    data.characters.map((c) => {
      if (c.parameter.kind !== 'symbol') {
        throw new Error('Expected twisted D symbols');
      }
      return c.parameter.symbol.toString();
    }),
  ).toEqual(values.rowSymbols?.map((s) => s.toString()));
  expect(data.characters.map((c) => canonicalPolynomial(c.degree))).toEqual(
    values.scalar.map((row) => canonicalPolynomial(row[identity])),
  );
});
