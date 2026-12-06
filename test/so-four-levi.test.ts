import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import * as kernel from '../src/unipotent/green/GreenKernel.js';
import * as factors from '../src/rootdata/DirectFactors.js';
import { readFixture } from './fixtures/FixtureIO.ts';
import { verifySO4LeviCase, verifySO4LeviInventory } from './fixtures/verify-so-four-levi.ts';

const fixture = readFixture(
  'so-four-levi.json',
  new URL('./fixtures/oracles/so-four-levi.json', import.meta.url),
);

it('pins exact native SO4 Levi maps and independent Spin4/PSO4 controls', () => {
  verifySO4LeviInventory(fixture);
});

for (const c of [...fixture.cases, ...fixture.controls]) {
  it(`${c.variant} ${c.kind} I=${c.leviSimpleRoots} w=${c.twistWord}: exact maps, labels, degrees and lattice`, () => {
    verifySO4LeviCase(api, c);
  });
}

it('retains the coupled lattice, GL2 maximal Levis and exact adjunction', () => {
  const group = api.rootdatum('so', 4);
  expect(group.rootLattice.quotient.torsion).toEqual([2n]);
  expect(group.corootLattice.quotient.torsion).toEqual([2n]);
  expect(() => factors.directFactors(group)).toThrow(/couples components/);
  expect(api.harishChandraInduction(group).apply([1])).toEqual([1n, 1n, 1n, 1n]);
  expect(api.lusztigInduction(group, [], [0, 1]).apply([1])).toEqual([1n, -1n, -1n, 1n]);

  for (const root of [0, 1]) {
    const induction = api.harishChandraInduction(group, [root]);
    expect(induction.levi.simpleroots).toEqual([group.simpleroots[root]]);
    expect(induction.levi.simplecoroots).toEqual([group.simplecoroots[root]]);
    expect(induction.levi.rank).toBe(2);
    expect(induction.levi.rootLattice.quotient.torsion).toEqual([]);
    expect(induction.levi.corootLattice.quotient.torsion).toEqual([]);
    expect(api.lusztigInduction(group, [root], [root]).scalar).toEqual(induction.scalar);
    const nonsplit = api.lusztigInduction(group, [root], [1 - root]);
    expect(nonsplit.leviCoset.F).not.toEqual([
      [1, 0],
      [0, 1],
    ]);
    expect(nonsplit.targetCharacters).toEqual(api.unipotentCharacters(group).characters);
  }
});

it('builds coupled SO4 maps without Green matrices or integral factor decomposition', () => {
  const green = vi.spyOn(kernel, 'greenFactorization').mockImplementation(() => {
    throw new Error('Green blocked');
  });
  const split = vi.spyOn(factors, 'directFactors').mockImplementation(() => {
    throw new Error('Integral product blocked');
  });

  try {
    const group = new api.RootDatum(
      [
        [1, -1],
        [1, 1],
      ],
      [
        [1, -1],
        [1, 1],
      ],
    );
    expect(api.harishChandraInduction(group, [0]).scalar.length).toBe(2);
    expect(api.lusztigInduction(group, [1], [0]).scalar.length).toBe(2);
    expect(green).not.toHaveBeenCalled();
    expect(split).not.toHaveBeenCalled();
  } finally {
    vi.restoreAllMocks();
  }
});

it('preserves the distinct factor-permuting D2 boundary and validates input words', () => {
  const group = api.rootdatum('so', 4);
  expect(() => api.harishChandraInduction(api.rootdatum('so-', 4))).toThrow(
    /factor-permuting|root-fixing/,
  );
  expect(() => api.lusztigInduction(api.rootdatum('so-', 4))).toThrow(
    /factor-permuting|root-fixing/,
  );
  expect(() => api.harishChandraInduction(group, [2])).toThrow(/Levi indices/);
  expect(() => api.harishChandraInduction(group, [0, 0])).toThrow(/distinct/);
  expect(() => api.lusztigInduction(group, [], [2])).toThrow(/twist word/);
});
