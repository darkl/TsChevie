import {requiredFixture} from './fixtures/FixtureIO.ts';
import type { OracleFixtureMap } from './fixtures/OracleFixtureTypes.ts';
import { readFixture } from './fixtures/FixtureIO.ts';
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import * as api from '../src/index.js';
import { classicalSpringerData } from '../src/unipotent/classical/springer/ClassicalSpringer.js';
import { spinBComponents } from '../src/unipotent/classical/isogeny/SpinBComponents.js';
import { spinBSpringerSeries } from '../src/unipotent/classical/springer/SpinSpringer.js';

const fixture = readFixture('spin-b-values.json', new URL('./fixtures/oracles/spin-b-values.json', import.meta.url));

// Independent natural Clifford algebra, e_i^2=1 and e_i e_j=-e_j e_i.
// The bottom bit records scalar sign; higher bits select natural basis vectors.
function multiply(a: bigint, b: bigint): bigint {
  const left = a >> 1n;
  const right = b >> 1n;
  let sign = (a ^ b) & 1n;

  for (let bit = 1n; bit <= left; bit <<= 1n) {
    if ((left & bit) !== 0n) {
      let preceding = right & (bit - 1n);

      while (preceding !== 0n) {
        sign ^= 1n;
        preceding &= preceding - 1n;
      }
    }
  }

  return ((left ^ right) << 1n) | sign;
}

function parity(value: number): number {
  let result = 0;

  while (value !== 0) {
    result ^= 1;
    value &= value - 1;
  }

  return result;
}

function cliffordGroup(partition: readonly number[]) {
  const volumes: bigint[] = [];
  let offset = 0n;

  for (const size of partition) {
    volumes.push((((1n << BigInt(size)) - 1n) << offset) << 1n);
    offset += BigInt(size);
  }

  const subsets = new Map<bigint, number>();

  for (let subset = 0; subset < 2 ** partition.length; subset++) {
    if (parity(subset) !== 0) {
      continue;
    }

    let word = 0n;

    for (const [i, volume] of volumes.entries()) {
      if ((subset & (1 << i)) !== 0) {
        word = multiply(word, volume);
      }
    }

    subsets.set(word, subset);
    subsets.set(word ^ 1n, subset);
  }

  const words = [...subsets.keys()];
  const inverses = new Map(words.map((x) => [x, words.find((y) => multiply(x, y) === 0n)!]));
  const conjugate = (x: bigint, a: bigint) => multiply(multiply(inverses.get(x)!, a), x);
  const center = words.filter((a) => words.every((b) => multiply(a, b) === multiply(b, a)));
  const orders = new Map<number, number>();

  for (const a of words) {
    let power = a;
    let order = 1;

    while (power !== 0n) {
      power = multiply(power, a);
      order++;
    }

    orders.set(order, (orders.get(order) ?? 0) + 1);
  }

  const classes = [
    ...new Set(
      words.map((a) =>
        words
          .map((x) => conjugate(x, a).toString())
          .sort()
          .join(','),
      ),
    ),
  ];

  // A sign choice on each odd-block volume fixes z. Nondegeneracy on the
  // even-word quotient makes it inner. Untwist a -> a*h and check the entire
  // twisted-class partition, not just its number of classes.
  for (let signs = 0; signs < 2 ** partition.length; signs++) {
    const action = (word: bigint): bigint => {
      if (parity(subsets.get(word)! & signs) !== 0) {
        return word ^ 1n;
      }

      return word;
    };
    const h = words.find((x) => words.every((a) => conjugate(inverses.get(x)!, a) === action(a)));
    expect(h).toBeDefined();
    const normalized = [
      ...new Set(
        words.map((a) =>
          words
            .map((x) => {
              const twisted = multiply(multiply(inverses.get(x)!, a), action(x));
              return multiply(twisted, h!).toString();
            })
            .sort()
            .join(','),
        ),
      ),
    ];
    expect(normalized.sort()).toEqual([...classes].sort());
  }

  return {
    order: words.length,
    center,
    classes: classes.length,
    elementOrders: [...orders].sort(([a], [b]) => a - b),
  };
}

it('distinguishes quaternionic and dihedral Spin B components and untwists every Clifford sign action', () => {
  for (const [partition, expectedOrders] of [
    [
      [5, 3, 1],
      [
        [1, 1],
        [2, 5],
        [4, 2],
      ],
    ],
    [
      [9, 5, 1],
      [
        [1, 1],
        [2, 1],
        [4, 6],
      ],
    ],
    [
      [11, 7, 3],
      [
        [1, 1],
        [2, 1],
        [4, 6],
      ],
    ],
    [
      [9, 7, 5, 3, 1],
      [
        [1, 1],
        [2, 19],
        [4, 12],
      ],
    ],
  ] as const) {
    const direct = cliffordGroup(partition);
    expect(direct.elementOrders).toEqual(expectedOrders);
    expect(direct.center).toEqual([0n, 1n]);
    expect(direct.classes).toBe(direct.order / 2 + 1);
    const dimension = partition.reduce((a: number, b: number) => a + b, 0);
    const uc = api.unipotentClasses(api.rootdatum('spin', dimension));
    const c = uc.classes.findIndex((c) => c.partition.join(',') === partition.join(','));
    expect(uc.classes[c].componentGroupOrder).toBe(direct.order);
    expect(uc.classes[c].componentGroupCenterInvariantFactors).toEqual([2]);

    for (const q of [3, 5, 9, 25, 3n ** 33n]) {
      expect(uc.rationalClassCounts(q)[c]).toBe(direct.classes);
    }
  }

  const source = requiredFixture(fixture.cases
    .find((entry) => entry.dimension === 15)
    .geometricClasses.find((c) => c.partition.join(',') === '9,5,1'));
  expect(source.rawSourceElementOrders).toEqual([
    [1, 1],
    [2, 5],
    [4, 2],
  ]);
  // D8 and Q8 have the same full character table. Element orders expose the
  // independent geometric discrepancy without discarding reliable value parity.
  expect(source.componentCharacters.at(-1)).toEqual([
    ['2', '0'],
    ['-2', '0'],
    ['0', '0'],
    ['0', '0'],
    ['0', '0'],
  ]);
});

it('matches every checked component character and faithful Springer support', () => {
  for (const entry of fixture.cases) {
    const so = classicalSpringerData('B', entry.rank, true, 0);
    const components = spinBComponents(so);
    expect(
      components.map((c) => c.characters.map((row) => row.map((x) => x.toCanonical(4)))),
    ).toEqual(entry.geometricClasses.map((c) => c.componentCharacters));
    expect(components.map((c) => c.classNames)).toEqual(
      entry.geometricClasses.map((c) => c.componentClassNames),
    );
    expect(components.map((c) => c.characterNames)).toEqual(
      entry.geometricClasses.map((c) => c.componentCharacterNames),
    );
    expect(components.map((c) => c.classSizes)).toEqual(
      entry.geometricClasses.map((c) => c.componentClassSizes),
    );
    const series = spinBSpringerSeries(so, entry.rank, components);
    const source = entry.springerSeries.filter((s) => s.faithful);
    expect(series.map((s) => s.relativeRank)).toEqual(source.map((s) => s.relativeRank));
    expect(series.map((s) => s.levi)).toEqual(source.map((s) => s.levi));
    // A1 character order in the oracle is sign/trivial. Translate it to B1
    // bipartition order before comparing the internal Springer correspondence.
    expect(series.map((s) => s.localSystems)).toEqual(
      source.map((s) => {
        if (s.relativeRank === 1) {
          return [...s.localSystems].reverse();
        }

        return s.localSystems;
      }),
    );
  }
});

it('keeps the first order-32 component and higher cuspidal charges rank general beyond the oracle', () => {
  for (const rank of [8, 9, 10, 12]) {
    const so = classicalSpringerData('B', rank, true, 0);
    const components = spinBComponents(so);
    const extra = spinBSpringerSeries(so, rank, components);
    const systems = extra.flatMap((s) => s.localSystems.map(([c, chi]) => `${c}:${chi}`));
    const expected = components.flatMap((c, i) => {
      if (c.covered) {
        return [`${i}:${c.baseOrder}`];
      }

      return [];
    });
    expect([...systems].sort()).toEqual([...expected].sort());
    expect(new Set(systems).size).toBe(systems.length);
    expect(extra.every((s) => s.levi.length === rank - s.relativeRank)).toBe(true);

    if (rank === 10) {
      expect(extra.some((s) => s.relativeRank === 0)).toBe(true);
    }

    if (rank === 12) {
      const c = so.classes.findIndex((c) => c.partition.join(',') === '9,7,5,3,1');
      const component = components[c];
      expect(component.order).toBe(32);
      expect(component.classNames.length).toBe(17);
      expect(component.characters.at(-1)!.map(String)).toEqual([
        '4',
        '-4',
        ...Array<string>(15).fill('0'),
      ]);
      expect(component.classSizes).toEqual([1, 1, ...Array<number>(15).fill(2)]);
    }
  }
});
