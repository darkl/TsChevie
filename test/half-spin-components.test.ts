import { expect, it } from 'vitest';
import * as api from '../src/index.js';
import { cliffordComponents } from '../src/unipotent/classical/isogeny/CliffordComponents.js';
import {
  halfSpinPhase,
  halfSpinValueFamily,
  typeDWeightedDynkin,
} from '../src/unipotent/classical/isogeny/HalfSpinData.js';
import { readFixture } from './fixtures/FixtureIO.ts';
import { halfSpinGroup, halfSpinInput } from './fixtures/verify-half-spin-values.ts';
import { verifySpinComponent } from './fixtures/verify-spin-values.ts';

const fixture = readFixture(
  'half-spin-values.json',
  new URL('./fixtures/oracles/half-spin-values.json', import.meta.url),
);

// Independent natural Clifford algebra: e_i^2=1, e_i e_j=-e_j e_i.
// Bit zero is the scalar sign; the remaining bits select orthogonal vectors.
function product(a: bigint, b: bigint): bigint {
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

function quotient(partition: readonly number[], killedSign: bigint) {
  const blocks: bigint[] = [];
  let offset = 0n;
  for (const size of partition) {
    blocks.push((((1n << BigInt(size)) - 1n) << offset) << 1n);
    offset += BigInt(size);
  }
  const words = new Map<bigint, number>();
  for (let subset = 0; subset < 2 ** blocks.length; subset++) {
    let word = 0n;
    let count = 0;
    for (let i = 0; i < blocks.length; i++) {
      if ((subset & (1 << i)) !== 0) {
        word = product(word, blocks[i]);
        count++;
      }
    }
    if (count % 2 === 0) {
      words.set(word, subset);
      words.set(word ^ 1n, subset);
    }
  }
  const volume = blocks.reduce(product, 0n) ^ killedSign;
  expect(product(volume, volume)).toBe(0n);
  const canonical = (word: bigint): bigint => {
    const other = product(word, volume);
    if (other < word) {
      return other;
    }
    return word;
  };
  const elements = [...new Set([...words.keys()].map(canonical))];
  const multiply = (a: bigint, b: bigint): bigint => canonical(product(a, b));
  const inverses = new Map(elements.map((a) => [a, elements.find((b) => multiply(a, b) === 0n)!]));
  const center = elements.filter((a) => elements.every((b) => multiply(a, b) === multiply(b, a)));
  const elementOrders = new Map<number, number>();
  for (const a of elements) {
    let power = 0n;
    let order = 0;
    do {
      power = multiply(power, a);
      order++;
    } while (power !== 0n);
    elementOrders.set(order, (elementOrders.get(order) ?? 0) + 1);
  }
  const classes = (action: (a: bigint) => bigint) => {
    const unseen = new Set(elements);
    const result: bigint[][] = [];
    for (const a of elements) {
      if (!unseen.has(a)) {
        continue;
      }
      const conjugates = [
        ...new Set(elements.map((x) => multiply(multiply(inverses.get(x)!, a), action(x)))),
      ].sort((a, b) => Number(a - b));
      result.push(conjugates);
      for (const x of conjugates) {
        unseen.delete(x);
      }
    }
    return result;
  };
  const signAction = (signs: number, a: bigint): bigint => {
    let overlap = words.get(a)! & signs;
    let parity = 0;
    while (overlap !== 0) {
      parity ^= 1;
      overlap &= overlap - 1;
    }
    return a ^ BigInt(parity);
  };
  return {
    elements,
    volume,
    words,
    canonical,
    multiply,
    center,
    classes,
    signAction,
    inverses,
    elementOrders: [...elementOrders].sort(([a], [b]) => a - b),
  };
}

it('checks the actual lattice kernel and every fixture component/Springer input', () => {
  for (const entry of fixture.cases) {
    const group = halfSpinGroup(api, entry);
    const input = halfSpinInput(api, entry);
    let form: 'halfspin0' | 'halfspin1';
    if (entry.orientation === 0) {
      form = 'halfspin0';
    } else {
      form = 'halfspin1';
    }
    let coset;
    if (input instanceof api.RootDatumCoset) {
      coset = input;
    }
    const family = halfSpinValueFamily(group, form, coset);
    const components = family.components(true);
    expect(halfSpinPhase(group)).toBe(String(entry.centralKernel.phase));
    expect(
      family.geometricClasses.map((c) => typeDWeightedDynkin(c.partition, c.name.endsWith('-'))),
    ).toEqual(entry.geometricClasses.map((c) => c.dynkin));
    expect(
      components.map((c) => c.characters.map((row) => row.map((v) => v.toCanonical(4)))),
    ).toEqual(entry.geometricClasses.map((c) => c.componentCharacters));
    expect(components.map((c) => c.classNames)).toEqual(
      entry.geometricClasses.map((c) => c.componentClassNames),
    );
    expect(components.map((c) => c.characterNames)).toEqual(
      entry.geometricClasses.map((c) => c.componentCharacterNames),
    );
    const series = family.extraSeries(components, true);
    const source = entry.springerSeries.filter((s) => s.faithful);
    expect(series.map((s) => s.localSystems)).toEqual(source.map((s) => s.localSystems));
    expect(series.map((s) => s.levi)).toEqual(source.map((s) => s.levi));
    expect(series.map((s) => s.phase)).toEqual(source.map((s) => s.phase));
  }
});

it('distinguishes D8 and Q8 half-spin quotients independently of their identical character tables', () => {
  for (const [partition, expectedOrders] of [
    [
      [7, 5, 3, 1],
      [
        [1, 1],
        [2, 5],
        [4, 2],
      ],
    ],
    [
      [13, 9, 5, 1],
      [
        [1, 1],
        [2, 1],
        [4, 6],
      ],
    ],
  ] as const) {
    for (const sign of [0n, 1n]) {
      const model = quotient(partition, sign);
      expect(model.elements.length).toBe(8);
      expect(model.center).toEqual([0n, 1n]);
      expect(model.elementOrders).toEqual(expectedOrders);
      expect(model.classes((x) => x).length).toBe(5);
      // Even sign changes fix the killed volume and induce inner automorphisms.
      // Verify the entire twisted-class partition after an explicit inner untwist.
      for (let signs = 0; signs < 16; signs++) {
        const action = (a: bigint): bigint => model.canonical(model.signAction(signs, a));
        const killedImage = model.canonical(model.signAction(signs, model.volume));
        if (killedImage !== 0n) {
          expect(killedImage).toBe(1n);
          continue;
        }
        const h = model.elements.find((h) =>
          model.elements.every(
            (x) => action(x) === model.multiply(model.multiply(h, x), model.inverses.get(h)!),
          ),
        );
        expect(h).toBeDefined();
        const ordinary = model
          .classes((x) => x)
          .map((c) => c.map(String).sort().join(','))
          .sort();
        const twisted = model
          .classes(action)
          .map((c) =>
            c
              .map((x) => model.multiply(x, h!))
              .map(String)
              .sort()
              .join(','),
          )
          .sort();
        expect(twisted).toEqual(ordinary);
      }
    }
  }
});

it('retains rank-general faithful cuspidal charges beyond the full-table ranks', () => {
  for (const control of fixture.componentCases) {
    const group = halfSpinGroup(api, { ...control, dimension: 2 * control.rank });
    const family = halfSpinValueFamily(
      group,
      control.orientation === 0 ? 'halfspin0' : 'halfspin1',
    );
    const components = family.components(true);
    const series = family.extraSeries(components, true);
    const c = family.geometricClasses.findIndex(
      (c) => c.partition.join(',') === control.partition.join(','),
    );
    expect(components[c].characters.map((row) => row.map((v) => v.toCanonical(4)))).toEqual(
      control.characters,
    );
    verifySpinComponent(api, control);
    expect(
      series.some(
        (s) => s.relativeRank === 0 && s.localSystems[0][0] === c && s.levi.length === 14,
      ),
    ).toBe(true);
    const actual = series.flatMap((s) => s.localSystems.map(([c, chi]) => `${c}:${chi}`)).sort();
    const expected = components
      .flatMap((component, c) => (component.covered ? [`${c}:${component.baseOrder}`] : []))
      .sort();
    expect(actual).toEqual(expected);
    expect(new Set(actual).size).toBe(actual.length);
  }
}, 600000);

it('handles the first order-32 half-spin component without constructing a full high-rank Weyl table', () => {
  const direct = quotient([11, 9, 7, 5, 3, 1], 0n);
  expect(direct.elements.length).toBe(32);
  expect(direct.center).toEqual([0n, 1n]);
  expect(direct.classes((x) => x).length).toBe(17);
  const order = 16;
  const characters = Array.from({ length: order }, (_, i) =>
    Array.from({ length: order }, (_, j) => {
      let overlap = i & j;
      let sign = 1n;
      while (overlap !== 0) {
        sign = -sign;
        overlap &= overlap - 1;
      }
      return sign;
    }),
  );
  const component = cliffordComponents(
    {
      classes: [
        {
          partition: [11, 9, 7, 5, 3, 1],
          name: 'control',
          dimension: 0,
          dimBu: 0,
          componentGroupOrder: order,
          componentGroupInvariantFactors: [2, 2, 2, 2],
          componentCharacters: characters,
          componentClassNames: characters.map((_, i) => String(i)),
          componentCharacterNames: characters.map((_, i) => String(i)),
        },
      ],
      series: [],
    },
    [true],
    '1',
    'pso',
  )[0];
  expect(component.order).toBe(32);
  expect(component.characters.at(-1)!.map(String)).toEqual([
    '4',
    '-4',
    ...Array<string>(15).fill('0'),
  ]);
  verifySpinComponent(api, {
    order: component.order,
    characters: component.characters.map((row) => row.map((x) => x.toCanonical(4))),
    active: component.activeCharacters,
    retained: component.retainedClasses,
    weights: component.weights.map(String),
    classSizes: component.classSizes,
  });
});
