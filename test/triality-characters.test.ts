import { expect, it, vi } from 'vitest';
import { identity, multiply } from '../src/algebra/Matrix.js';
import * as api from '../src/index.js';
import * as springer from '../src/unipotent/green/SpringerGreen.js';
import * as triality from '../src/unipotent/type-d/triality/TrialityCharacters.js';
import * as typeD from '../src/unipotent/type-d/TypeDSpringer.js';
import { canonicalPolynomial } from './fixtures/canonical.ts';
import { readFixture } from './fixtures/FixtureIO.ts';
import {
  verifyTrialityCharacterCase,
  verifyTrialityCharacterInventory,
} from './fixtures/verify-triality-characters.ts';
import { trialityGroup } from './fixtures/verify-triality-values.ts';

const fixture = readFixture(
  'unipotent-characters-triality.json',
  new URL('./fixtures/oracles/unipotent-characters-triality.json', import.meta.url),
);
it('pins exact triality metadata for all three forms, both orientations and even/odd controls', () =>
  verifyTrialityCharacterInventory(fixture));

// This runs before any triality character record has populated the metadata cache.
it('constructs triality records with Weyl, Springer and Green table access blocked', () => {
  vi.spyOn(triality, 'trialityCharacterData').mockImplementation(() => {
    throw new Error('Weyl character-table access blocked');
  });
  vi.spyOn(springer, 'springerGreenBlock').mockImplementation(() => {
    throw new Error('Green solver blocked');
  });
  vi.spyOn(typeD, 'typeDSpringerData').mockImplementation(() => {
    throw new Error('Springer data blocked');
  });
  try {
    const input = api.rootdatum('3D4sc');
    const data = api.unipotentCharacters(input);
    expect(data.coset).toBe(input);
    expect(data.characters).toHaveLength(8);
    expect(new api.UnipotentCharacters(input).characters).toBe(data.characters);
  } finally {
    vi.restoreAllMocks();
  }
});

for (const entry of fixture.cases) {
  it(`${entry.family} orientation=${entry.orientation}: full exact degrees, labels, phases, families and actual/almost series`, () =>
    verifyTrialityCharacterCase(api, entry));
}

it('distinguishes actual G2 induction and both cuspidal characters from the almost basis', () => {
  const data = api.unipotentCharacters(api.rootdatum('3D4'));
  expect(data.harishChandraSeries.map((s) => s.characterIndices)).toEqual([
    [0, 1, 4, 5, 6, 2],
    [3],
    [7],
  ]);
  expect(data.almostHarishChandraSeries.map((s) => s.characterIndices)).toEqual([
    [0, 1, 2, 3, 4, 5, 6],
    [7],
  ]);
  expect(data.harishChandraSeries[0].parameterExponents).toEqual([1, 3]);
  expect(data.characters[3].fakeDegree.isZero).toBe(false);
  expect(data.characters[7].fakeDegree.isZero).toBe(true);
  expect(data.characters[3].frobeniusEigenvalue).toEqual({ order: 1, exponent: 0 });
  expect(data.characters[7].frobeniusEigenvalue).toEqual({ order: 2, exponent: 1 });
});

it('retains inverse ambient triality while using the canonical relative almost action', () => {
  for (const family of ['3D4', '3D4sc', '3gpin8'] as const) {
    const forward = api.rootdatum(family);
    const inverse = api.spets(forward.W, multiply(forward.F, forward.F));
    const first = api.unipotentCharacters(forward);
    const second = api.unipotentCharacters(inverse);
    expect(second).not.toBe(first);
    expect(first.coset).toBe(forward);
    expect(second.coset).toBe(inverse);
    expect(second.coset?.F).toEqual(multiply(forward.F, forward.F));
    expect(first.characters).toBe(second.characters);
    expect(first.coset?.phi.slice(0, 4)).toEqual([1, 3, 2, 0]);
    expect(second.coset?.phi.slice(0, 4)).toEqual([3, 0, 2, 1]);
    expect(first.harishChandraSeries[1].levi).toEqual([0, 1, 2, 3]);
    expect(second.harishChandraSeries[1].levi).toEqual([0, 3, 2, 1]);
    expect(first.almostHarishChandraSeries[0].relativeFrobenius).toEqual([1, 3, 2, 0]);
    expect(second.almostHarishChandraSeries[0].relativeFrobenius).toEqual([1, 3, 2, 0]);
  }
});

it('preserves character metadata across central isogenies and keeps their integral inputs', () => {
  const adjoint = api.unipotentCharacters(api.rootdatum('3D4'));
  const simplyConnected = api.unipotentCharacters(api.rootdatum('3D4sc'));
  const central = api.unipotentCharacters(api.rootdatum('3gpin8'));
  expect(simplyConnected.group.rootLattice.quotient.torsion).toEqual([2n, 2n]);
  expect(central.group.rank).toBe(6);
  expect(central.coset?.F).toHaveLength(6);
  for (const data of [simplyConnected, central]) {
    expect(data.characters).toBe(adjoint.characters);
    expect(data.families).toBe(adjoint.families);
    expect(data.harishChandraSeries).toEqual(adjoint.harishChandraSeries);
    expect(data.almostHarishChandraSeries).toEqual(adjoint.almostHarishChandraSeries);
  }
});

it('keeps the paired lattice and full central action under an integral ambient basis change', () => {
  const original = api.rootdatum('3gpin8');
  const basis = identity(original.W.rank);
  const inverseBasis = identity(original.W.rank);
  basis[0][1] = 1;
  inverseBasis[0][1] = -1;
  const changed = new api.RootDatum(
    original.W.simpleroots.map((row) =>
      row.map((x, i) => {
        if (i === 1) {
          return x + row[0];
        }
        return x;
      }),
    ),
    original.W.simplecoroots.map((row) =>
      row.map((x, i) => {
        if (i === 0) {
          return x - row[1];
        }
        return x;
      }),
    ),
  );
  const F = multiply(multiply(inverseBasis, original.F), basis);
  const input = api.spets(changed, F);
  const data = api.unipotentCharacters(input);
  const expected = api.unipotentCharacters(original);
  expect(data.group).toBe(changed);
  expect(data.coset).toBe(input);
  expect(data.coset?.F).toEqual(F);
  expect(data.characters).toBe(expected.characters);
  expect(data.harishChandraSeries).toEqual(expected.harishChandraSeries);
  expect(data.almostHarishChandraSeries).toEqual(expected.almostHarishChandraSeries);
});

it('matches the complete exact identity value columns in the earlier even and odd triality fixtures', () => {
  const values = readFixture(
    'triality-values.json',
    new URL('./fixtures/oracles/triality-values.json', import.meta.url),
  );
  for (const entry of values.cases) {
    const data = api.unipotentCharacters(trialityGroup(api, entry));
    const identityColumn = entry.rationalClasses.findIndex(([support]: [number, number]) =>
      entry.geometricClasses[support].partition.every((x: number) => x === 1),
    );
    expect(identityColumn).toBeGreaterThanOrEqual(0);
    expect(data.characters.map((c) => c.name)).toEqual(entry.unipotentRowNames);
    for (const [i, c] of data.characters.entries()) {
      const terms = entry.unipotent[i][identityColumn].map(
        ([e, a, b]: [number, string, string]) => {
          expect(e % 2).toBe(0);
          return [e / 2, a, b] as [number, string, string];
        },
      );
      expect(canonicalPolynomial(c.degree)).toEqual(canonicalPolynomial(terms));
    }
  }
});
