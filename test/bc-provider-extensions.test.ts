import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import * as kernel from '../src/unipotent/green/GreenKernel.js';
import {
  bcExtensionRelativeFrame,
  normalizeBCExtensionRecord,
} from './fixtures/BCExtensionFrame.ts';
import { readFixture } from './fixtures/FixtureIO.ts';
import {
  bcExtensionInput,
  verifyBCExtensionClasses,
  verifyBCExtensionICC,
  verifyBCExtensionInventory,
  verifyBCExtensionValues,
} from './fixtures/verify-bc-extensions.ts';

const fixture = readFixture(
  'classical-bc-extensions.json',
  new URL('./fixtures/oracles/classical-bc-extensions.json', import.meta.url),
);

it('pins complete exact B/C central-extension and Frobenius inputs', () => {
  verifyBCExtensionInventory(fixture);
});

for (const entry of fixture.cases) {
  const name = `${entry.variant} ${entry.dimension} p=${entry.characteristic}`;

  it(name + ': pure class and Springer metadata', () => {
    const solve = vi.spyOn(kernel, 'greenFactorization').mockImplementation(() => {
      throw new Error('Class metadata must stay independent of Green factors');
    });

    try {
      verifyBCExtensionClasses(api, entry);
    } finally {
      solve.mockRestore();
    }
  });

  for (const kind of ['green', 'unipotent'] as const) {
    it(name + `: full exact ${kind} in both column conventions`, () => {
      verifyBCExtensionValues(api, entry, kind);
    });
  }

  it(name + ': every exact ICC block', () => {
    verifyBCExtensionICC(api, entry);
  });

  it(name + ': standalone characters and Levi maps preserve the ambient lattice', () => {
    const { group, input, coset } = bcExtensionInput(api, entry);
    const base = api.rootdatum(entry.family, entry.dimension);
    const actual = api.unipotentCharacters(input);
    const expected = api.unipotentCharacters(base);
    expect(actual.group).toBe(group);
    expect(actual.coset).toBe(coset);
    expect(actual.characters).toEqual(expected.characters);
    expect(actual.families).toEqual(expected.families);
    expect(actual.harishChandraSeries).toEqual(
      expected.harishChandraSeries.map((s) => ({
        ...s,
        levi: s.levi.map((i) => entry.permutation.indexOf(i)),
      })),
    );
    const roots = [0, 1].map((i) => entry.permutation.indexOf(i));
    const hc = api.harishChandraInduction(input, roots);
    expect(hc.scalar).toEqual(api.harishChandraInduction(base, [0, 1]).scalar);
    expect(hc.group).toBe(group);
    expect(hc.coset).toBe(coset);
    expect(hc.levi.rank).toBe(group.rank);
    expect(hc.levi.simpleroots).toEqual(hc.leviSimpleRoots.map((i) => group.simpleroots[i]));
    expect(hc.levi.simplecoroots).toEqual(hc.leviSimpleRoots.map((i) => group.simplecoroots[i]));
    const lusztig = api.lusztigInduction(input, roots);
    expect(lusztig.scalar).toEqual(hc.scalar);
    expect(lusztig.group).toBe(group);
    expect(lusztig.coset).toBe(coset);
    expect(api.harishChandraRestriction(input, roots).scalar).toEqual(
      hc.columnNames.map((_, j) => hc.scalar.map((row) => row[j])),
    );
    const word = [entry.permutation.indexOf(0)];
    const torus = api.lusztigInduction(input, [], word);
    expect(torus.scalar).toEqual(api.lusztigInduction(base, [], [0]).scalar);
    expect(api.lusztigRestriction(input, [], word).scalar).toEqual(
      torus.columnNames.map((_, j) => torus.scalar.map((row) => row[j])),
    );

    if (coset !== undefined) {
      expect(hc.leviCoset?.F).toEqual(coset.F);
    }
  });
}

it('certifies a reordered dual relative frame without changing the source', () => {
  const source = [
    [2, -1, -1],
    [-2, 2, 0],
    [-1, 0, 2],
  ];
  const before = source.map((row) => [...row]);
  const frame = bcExtensionRelativeFrame(source, false);
  expect(frame.sourceRelativeFrame).toEqual([1, 0, 2]);
  expect(frame.relativeCartan).toEqual([
    [2, -1, 0],
    [-2, 2, -1],
    [0, -1, 2],
  ]);
  expect(frame.sourceRelativeCartan).toEqual(before);
  expect(source).toEqual(before);
  expect(() =>
    bcExtensionRelativeFrame(
      [
        [2, -1],
        [-1, 2],
      ],
      false,
    ),
  ).toThrow(/double-edge/);
  expect(() =>
    bcExtensionRelativeFrame(
      [
        [2, -2, -1],
        [-1, 2, -1],
        [-1, -1, 2],
      ],
      false,
    ),
  ).toThrow();
  expect(() =>
    normalizeBCExtensionRecord(
      '{"family":"spin","series":[{"centralCharacter":[],"relativeCartan":[[2,0.5],[0,2]]}]}',
    ),
  ).toThrow(/integral/);
});
