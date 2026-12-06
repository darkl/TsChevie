import {requiredFixture} from './fixtures/FixtureIO.ts';
import { readFixture } from './fixtures/FixtureIO.ts';
import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import { identity, multiply, type Matrix } from '../src/algebra/Matrix.js';
import * as weyl from '../src/unipotent/classical/characters/SignedCharacters.js';
import * as green from '../src/unipotent/green/SpringerGreen.js';
import * as icc from '../src/unipotent/classical/springer/SpinICC.js';
import { F4UnipotentFamily } from '../src/unipotent/exceptional/F4Provider.js';
import { verifyF4ClassCase, verifyF4ClassInventory } from './fixtures/verify-f4-class-metadata.ts';

const fixture = readFixture('f4-class-metadata.json', new URL('./fixtures/oracles/f4-class-metadata.json', import.meta.url));

it('pins complete exact good-characteristic F4 geometry, component and Springer metadata', () => {
  verifyF4ClassInventory(fixture);
});

for (const entry of fixture.cases) {
  it(`F4 ${entry.frame} roots=${entry.permutation} p=${entry.characteristic}: exact class metadata`, () => {
    verifyF4ClassCase(api, entry);
  });
}

function permutations(values: readonly number[]): number[][] {
  if (values.length === 0) {
    return [[]];
  }

  return values.flatMap((first) =>
    permutations(values.filter((x) => x !== first)).map((tail) => [first, ...tail]),
  );
}

it('identifies the F4(a3) component S4 by independent permutation characters', () => {
  const entry = fixture.cases[0];
  const classes = entry.classes[10].componentClassNames;
  const sizes = Array<number>(5).fill(0);
  const characters = Array.from({ length: 5 }, () => Array<string>(5).fill(''));
  const matchings = [
    [
      [0, 1],
      [2, 3],
    ],
    [
      [0, 2],
      [1, 3],
    ],
    [
      [0, 3],
      [1, 2],
    ],
  ] as const;
  const matchingName = (pairs: readonly (readonly number[])[]): string =>
    pairs
      .map((pair) => [...pair].sort((a, b) => a - b).join(''))
      .sort()
      .join(':');

  for (const permutation of permutations([0, 1, 2, 3])) {
    const seen = new Set<number>();
    const cycles: number[] = [];

    for (let i = 0; i < 4; i++) {
      if (seen.has(i)) {
        continue;
      }

      let j = i;
      let length = 0;

      while (!seen.has(j)) {
        seen.add(j);
        length++;
        j = permutation[j];
      }

      cycles.push(length);
    }

    const column = classes.indexOf(cycles.sort((a, b) => b - a).join(''));
    expect(column).toBeGreaterThanOrEqual(0);
    sizes[column]++;
    let sign = 1;

    if ((4 - cycles.length) % 2 !== 0) {
      sign = -1;
    }

    const standard = permutation.filter((x, i) => x === i).length - 1;
    const matching =
      matchings.filter(
        (pairs) =>
          matchingName(pairs.map((pair) => pair.map((i) => permutation[i]))) ===
          matchingName(pairs),
      ).length - 1;
    const values = [sign, sign * standard, matching, standard, 1];

    for (let row = 0; row < values.length; row++) {
      const value = String(values[row]);

      if (characters[row][column] !== '') {
        expect(characters[row][column]).toBe(value);
      }

      characters[row][column] = value;
    }
  }

  expect(sizes).toEqual(entry.components[10].classSizes);
  expect(characters).toEqual(entry.components[10].characters);
  expect(entry.metadata.springerSeries[1].localSystems).toEqual([[10, 0]]);
  expect(entry.classes[10].componentCharacterNames[0]).toBe('1111');
});

it('computes class and Springer-fiber dimensions from weighted Dynkin roots in every input frame', () => {
  for (const entry of fixture.cases) {
    const group = new api.RootDatum(entry.simpleRoots, entry.simpleCoroots);
    const uc = api.unipotentClasses(group, entry.characteristic);

    for (const [i, weights] of entry.weightedDynkin.entries()) {
      const rootWeights = group.rootdec
        .slice(0, group.N)
        .map((root) => root.reduce((sum, x, j) => sum + x * weights[j], 0));
      const dimBu =
        rootWeights.filter((x) => x === 0).length + rootWeights.filter((x) => x === 1).length / 2;
      expect(uc.classes[i].dimBu).toBe(dimBu);
      expect(uc.classes[i].dimension).toBe(2 * (group.N - dimBu));
    }
  }
});

it('pins Alvis-Carter 2_1 and 2_3 by long/short traces and their nontrivial C2 local systems', () => {
  // The standard S3 representation factors through either A2 end of F4.
  // Killing the long reflections gives 2_1; killing the short ones gives 2_3.
  const a = [
    [0, 1],
    [1, 0],
  ] as const;
  const b = [
    [-1, 0],
    [-1, 1],
  ] as const;
  expect(multiply(a, a)).toEqual(identity(2));
  expect(multiply(b, b)).toEqual(identity(2));
  const ab = multiply(a, b);
  expect(multiply(multiply(ab, ab), ab)).toEqual(identity(2));

  for (const entry of fixture.cases) {
    const group = new api.RootDatum(entry.simpleRoots, entry.simpleCoroots);
    const uc = api.unipotentClasses(group, entry.characteristic);
    const long = new Set(group.components[0].indices.slice(0, 2));
    const short = new Set(group.components[0].indices.slice(2));
    const representations: readonly (readonly [string, readonly Matrix[], string])[] = [
      ['2_1', [identity(2), identity(2), a, b], 'F4(a2)'],
      ['2_3', [a, b, identity(2), identity(2)], 'F4(a1)'],
    ] as const;

    for (const [label, matrices, support] of representations) {
      const source = requiredFixture(entry.weylCharacters.find((c) => c.kondo === label));
      const traces = Array<string>(4).fill('');

      for (const [i, root] of group.components[0].indices.entries()) {
        traces[root] = String(matrices[i][0][0] + matrices[i][1][1]);
      }

      expect(traces).toEqual(source.simpleReflectionTraces);
      const row = uc.springerSeries[0].characterNames!.indexOf(label);
      const c = uc.classes.findIndex((c) => c.name === support);
      const nontrivial = uc.classes[c].componentCharacterNames!.indexOf('11');
      expect(uc.springerSeries[0].localSystems[row]).toEqual([c, nontrivial]);
      expect(entry.components[c].characters[nontrivial]).toEqual(['1', '-1']);
      expect(long.size).toBe(2);
      expect(short.size).toBe(2);
    }
  }
});

it('retains the Alvis-Carter row order under every paired-root reordering', () => {
  const group = api.rootdatum('F4');
  const baseline = api.unipotentClasses(group, 5);

  for (const permutation of permutations([0, 1, 2, 3])) {
    const reordered = new api.RootDatum(
      permutation.map((i) => group.simpleroots[i]),
      permutation.map((i) => group.simplecoroots[i]),
    );
    const uc = api.unipotentClasses(reordered, 5);
    expect(uc.group).toBe(reordered);
    expect(uc.classes).toEqual(baseline.classes);
    expect(uc.springerSeries).toEqual(baseline.springerSeries);
    expect(uc.rationalClassNamesAt(25)).toEqual(baseline.rationalClassNamesAt(25));
    const indices = reordered.components[0].indices;
    expect(indices.map((i) => indices.map((j) => reordered.cartan[i][j]))).toEqual(
      uc.springerSeries[0].relativeCartan,
    );
  }
});

it('serves class-only metadata without Weyl tables, Green factors, ICC or values', () => {
  const blocked = (): never => {
    throw new Error('Table construction blocked');
  };
  const boundaries = [
    vi.spyOn(weyl, 'signedCharacterData').mockImplementation(blocked),
    vi.spyOn(green, 'springerGreenBlock').mockImplementation(blocked),
    vi.spyOn(icc, 'spinICCSeries').mockImplementation(blocked),
    vi.spyOn(F4UnipotentFamily.prototype, 'valueProvider').mockImplementation(blocked),
  ];

  try {
    const uc = api.unipotentClasses(api.rootdatum('F4'));
    expect(uc.springerSeriesAt(5).map((s) => s.localSystems.length)).toEqual([25, 1]);
    expect(uc.rationalClassesAt(49)).toHaveLength(26);
    expect(uc.closureCovers).toHaveLength(16);
    expect(uc.springerSeriesAt(25)).toBe(uc.springerSeries);

    for (const boundary of boundaries) {
      expect(boundary).not.toHaveBeenCalled();
    }
  } finally {
    vi.restoreAllMocks();
  }
});

it('selects defining-characteristic data and validates compatible prime-power fields', () => {
  const generic = api.unipotentClasses(api.rootdatum('F4'));

  for (const p of [2, 3]) {
    const bad = api.unipotentClasses(api.rootdatum('F4'), p);
    let expected = 28;

    if (p === 2) {
      expected = 35;
    }

    expect(bad.rationalClassCounts(p).reduce((sum, n) => sum + n, 0)).toBe(expected);
  }

  for (const q of [4, 9]) {
    expect(() => generic.springerSeriesAt(q)).toThrow(/good characteristic/);
    expect(() => generic.rationalClassesAt(q)).toThrow(/good characteristic/);
  }

  expect(() => generic.rationalClassesAt(6)).toThrow(/prime power/);
  const p5 = api.unipotentClasses(api.rootdatum('F4'), 5);
  expect(p5.rationalClassCounts(125).reduce((sum, n) => sum + n, 0)).toBe(26);
  expect(() => p5.springerSeriesAt(7)).toThrow(/recorded characteristic/);
});

it('selects good-characteristic Green, ICC and actual-value capabilities from the same classes', () => {
  const uc = api.unipotentClasses(api.rootdatum('F4'), 5);
  expect(api.greenTable(uc).scalar).toHaveLength(26);
  expect(api.iccTable(uc).scalar).toHaveLength(25);
  expect(api.iccTable(uc, 1).localSystems).toEqual([[10, 0]]);
  expect(api.unipotentValues(uc).scalar).toHaveLength(37);
});
