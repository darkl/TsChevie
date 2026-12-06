import {requiredFixture} from './fixtures/FixtureIO.ts';
import { readFixture } from './fixtures/FixtureIO.ts';
import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import * as weyl from '../src/unipotent/classical/characters/SignedCharacters.js';
import * as green from '../src/unipotent/green/SpringerGreen.js';
import * as icc from '../src/unipotent/classical/springer/SpinICC.js';
import { F4UnipotentFamily } from '../src/unipotent/exceptional/F4Provider.js';
import {
  verifyF4BadClassCase,
  verifyF4BadClassInventory,
  verifyF4BadComponents,
} from './fixtures/verify-f4-bad-class-metadata.ts';

const fixture = readFixture('f4-bad-class-metadata.json', new URL('./fixtures/oracles/f4-bad-class-metadata.json', import.meta.url));

it('pins the complete exact characteristic-three and characteristic-two F4 inventories', () => {
  verifyF4BadClassInventory(fixture);
});

it('compares exact cyclic character coordinates and Hermitian orthogonality in the declared bases', () => {
  for (const entry of fixture.cases) {
    expect(verifyF4BadComponents(api, entry)).toBeGreaterThan(0);
  }
});

it('normalizes equivalent third- and fourth-root expressions to the same exact coordinates', () => {
  const z3 = api.CyclotomicNumber.rootOfUnity(3);
  expect(z3.pow(2).toCanonical(3)).toEqual(z3.neg().sub(1).toCanonical(3));
  expect(z3.pow(2).add(z3).add(1).toCanonical(3)).toEqual(['0', '0']);
  expect(new api.CyclotomicNumber(4, [0, 0, 1]).toCanonical(4)).toEqual(
    api.CyclotomicNumber.of(-1).toCanonical(4),
  );
});

for (const entry of fixture.cases) {
  it(`F4 p=${entry.characteristic} ${entry.frame} roots=${entry.permutation}: exact complete metadata`, () => {
    verifyF4BadClassCase(api, entry);
  });
}

for (const p of [3, 2]) {
  it(`retains every regular component character and its Springer series at p=${p}`, () => {
    const uc = api.unipotentClasses(api.rootdatum('F4'), p);
    const regular = uc.classes.findIndex((c) => c.name === 'F4');
    const record = uc.classes[regular];
    let n = 3;
    let labels = ['1', 'E3', 'E3^2'] as const;
    let expected = [
      [0, 4, 0],
      [1, 0, 5],
      [2, 0, 6],
    ] as const;

    if (p === 2) {
      n = 4;
      labels = ['1', 'E4', '-1', 'E4^3'];
      expected = [
        [0, 4, 0],
        [1, 0, 4],
        [2, 2, 1],
        [3, 0, 3],
      ];
    }

    expect(record).toMatchObject({
      dimBu: 0,
      dimension: 48,
      componentGroupOrder: n,
      componentGroupIsAbelian: true,
      componentGroupInvariantFactors: [n],
      componentGroupCenterInvariantFactors: [n],
      componentClassNames: labels,
      componentCharacterNames: labels,
    });
    const systems = uc.springerSeries.flatMap((s) =>
      s.localSystems
        .filter(([c]) => c === regular)
        .map(([, a]) => [a, s.relativeRank, s.harishChandraSeries] as const),
    );
    expect(systems.sort(([a], [b]) => a - b)).toEqual(expected);
    expect(uc.rationalClassesAt(p ** 2).filter(([c]) => c === regular)).toEqual(
      Array.from({ length: n }, (_, a) => [regular, a]),
    );
    const names = uc.rationalClassNamesAt(p ** 3);
    const regularNames = uc.rationalClassesAt(p ** 3).flatMap(([c], i) => {
      if (c === regular) {
        return [names[i]];
      }
      return [];
    });
    expect(regularNames).toEqual(labels.map((label, a) => (a === 0 ? 'F4' : `F4_(${label})`)));
  });
}

it('keeps the S3 sign singleton and all 35 pairs in characteristic two', () => {
  // Geck (2023), section 4.1, independently gives35 rational unipotent classes.
  const even = api.unipotentClasses(api.rootdatum('F4'), 2);
  const odd = api.unipotentClasses(api.rootdatum('F4'), 3);
  const a3 = even.classes.findIndex((c) => c.name === 'F4(a3)');
  expect(even.classes[a3]).toMatchObject({
    componentGroupOrder: 6,
    componentGroupIsAbelian: false,
    componentGroupCenterInvariantFactors: [],
    componentClassNames: ['111', '21', '3'],
    componentCharacterNames: ['111', '21', '3'],
  });
  expect(odd.classes[a3].componentGroupOrder).toBe(24);
  expect(even.springerSeries.map((s) => s.localSystems.length)).toEqual([25, 1, 5, 1, 1, 1, 1]);
  expect(even.springerSeries[1]).toMatchObject({
    relativeRank: 0,
    harishChandraSeries: 8,
    localSystems: [[a3, 0]],
  });
  expect(even.rationalClassesAt(2)).toHaveLength(35);
  expect(even.springerSeries.flatMap((s) => s.localSystems)).toHaveLength(35);
  const a2 = even.classes.findIndex((c) => c.name === 'F4(a2)');
  expect(even.classes[a2]).toMatchObject({
    componentGroupOrder: 8,
    componentGroupIsAbelian: false,
    componentGroupCenterInvariantFactors: [2],
    componentClassNames: ['11.', '1.1', '.11', '2.', '.2'],
  });
});

it('derives the S3 component characters from permutations and distinguishes the D8 element orders', () => {
  const entry = requiredFixture(fixture.cases.find((e) => e.characteristic === 2));
  const perms = [
    [0, 1, 2],
    [0, 2, 1],
    [1, 0, 2],
    [1, 2, 0],
    [2, 0, 1],
    [2, 1, 0],
  ] as const;
  const classes = ['111', '21', '3'] as const;
  const sizes = [0, 0, 0];
  const values = Array.from({ length: 3 }, () => Array<string>(3).fill(''));

  for (const perm of perms) {
    const fixed = perm.filter((x, i) => x === i).length;
    let column = 2;
    let sign = 1;

    if (fixed === 3) {
      column = 0;
    } else if (fixed === 1) {
      column = 1;
      sign = -1;
    }

    sizes[column]++;
    for (const [row, value] of [sign, fixed - 1, 1].entries()) {
      values[row][column] = String(value);
    }
  }

  const a3 = entry.classes.findIndex((c) => c.name === 'F4(a3)');
  expect(entry.classes[a3].componentCharacterNames).toEqual(classes);
  expect(entry.components[a3].classSizes).toEqual(sizes);
  expect(entry.components[a3].characters).toEqual(values.map((row) => row.map((x) => [x, '0'])));
  const a2 = entry.classes.findIndex((c) => c.name === 'F4(a2)');
  const square: number[][] = [];

  for (let rotation = 0; rotation < 4; rotation++) {
    for (const direction of [-1, 1]) {
      square.push(Array.from({ length: 4 }, (_, i) => (rotation + direction * i + 4) % 4));
    }
  }

  const compose = (left: readonly number[], right: readonly number[]): number[] =>
    left.map((i) => right[i]);
  const orders = new Map<number, number>();
  const central = square.filter((g) =>
    square.every((h) => compose(g, h).every((value, i) => value === compose(h, g)[i])),
  );

  for (const g of square) {
    let power = [0, 1, 2, 3];
    let order = 0;

    do {
      power = compose(power, g);
      order++;
    } while (power.some((value, i) => value !== i));

    orders.set(order, (orders.get(order) ?? 0) + 1);
  }

  expect(central).toHaveLength(2);
  expect(entry.components[a2].elementOrderCounts).toEqual([...orders].sort(([a], [b]) => a - b));
});

it('retains source-provided bad-characteristic dimensions and weighted-diagram dimensions where available', () => {
  for (const entry of fixture.cases) {
    const group = new api.RootDatum(entry.simpleRoots, entry.simpleCoroots);
    const uc = api.unipotentClasses(group, entry.characteristic);

    for (const [i, weights] of entry.weightedDynkin.entries()) {
      if (weights === null) {
        expect(uc.classes[i].dimBu).toBe(entry.classes[i].dimBu);
        continue;
      }

      const rootWeights = group.rootdec
        .slice(0, group.N)
        .map((root) => root.reduce((sum, x, j) => sum + x * weights[j], 0));
      const dim =
        rootWeights.filter((x) => x === 0).length + rootWeights.filter((x) => x === 1).length / 2;
      expect(uc.classes[i].dimBu).toBe(dim);
      expect(uc.classes[i].dimension).toBe(2 * (group.N - dim));
    }
  }
});

it('transports the relative B2 Levi under all paired-root reorderings', () => {
  const group = api.rootdatum('F4');
  const permutations = (values: readonly number[]): number[][] => {
    if (values.length === 0) {
      return [[]];
    }
    return values.flatMap((first) =>
      permutations(values.filter((x) => x !== first)).map((tail) => [first, ...tail]),
    );
  };

  for (const p of [2, 3]) {
    const baseline = api.unipotentClasses(group, p);

    for (const permutation of permutations([0, 1, 2, 3])) {
      const reordered = new api.RootDatum(
        permutation.map((i) => group.simpleroots[i]),
        permutation.map((i) => group.simplecoroots[i]),
      );
      const uc = api.unipotentClasses(reordered, p);
      expect(uc.classes).toEqual(baseline.classes);
      const canonical = reordered.components[0].indices;
      const series = baseline.springerSeries.map((s) => {
        const sourceLevi = s.levi.map((i) => group.components[0].indices.indexOf(i));
        return { ...s, levi: sourceLevi.map((i) => canonical[i]).sort((a, b) => a - b) };
      });
      expect(uc.springerSeries).toEqual(series);
      expect(uc.rationalClassNamesAt(p ** 2)).toEqual(baseline.rationalClassNamesAt(p ** 2));
    }
  }
});

it('reads bad-characteristic metadata independently of Weyl, Green, ICC and value construction', () => {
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
    for (const p of [2, 3]) {
      const uc = api.unipotentClasses(api.rootdatum('F4'), p);
      expect(uc.springerSeriesAt(p ** 2)).toBe(uc.springerSeries);
      expect(uc.rationalClassNamesAt(p ** 3)).toEqual(uc.rationalClassNames);
    }
    for (const boundary of boundaries) {
      expect(boundary).not.toHaveBeenCalled();
    }
  } finally {
    vi.restoreAllMocks();
  }
});

it('requires the defining characteristic before field descent and rejects incompatible fields', () => {
  const group = api.rootdatum('F4');
  const generic = api.unipotentClasses(group);
  expect(generic.classes).toHaveLength(16);

  for (const p of [2, 3]) {
    expect(() => generic.springerSeriesAt(p)).toThrow(/characteristic-specific/);
    expect(() => generic.rationalClassesAt(p ** 2)).toThrow(/characteristic-specific/);
    const uc = api.unipotentClasses(group, p);
    let other = 2;

    if (p === 2) {
      other = 3;
    }

    expect(() => uc.springerSeriesAt(other)).toThrow(/recorded characteristic/);
    expect(() => uc.rationalClassNamesAt(other ** 2)).toThrow(/recorded characteristic/);
    expect(() => uc.rationalClassesAt(6)).toThrow(/prime power/);
    expect(() => api.greenTable(uc)).toThrow(/exact/);
    expect(() => api.unipotentValues(uc)).toThrow(/exact/);
    expect(api.unipotentValues(uc, { exact: true }).scalar).toHaveLength(37);
    expect(api.greenTable(uc, { exact: true }).columnNames).toHaveLength(
      uc.rationalClassNames.length,
    );
    expect(api.iccTable(uc).scalar).toHaveLength(25);
  }

  expect(() => api.unipotentClasses(group, 4)).toThrow(/prime/);
});
