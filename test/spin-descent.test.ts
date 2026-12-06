import { expect, it } from 'vitest';
import { IntegerLattice } from '../src/algebra/IntegerLattice.js';
import * as api from '../src/index.js';
import { RootDatum, rootdatum, unipotentClasses } from '../src/index.js';
import { readFixture, requiredFixture } from './fixtures/FixtureIO.ts';
import {
  verifySpinDescentCase,
  verifySpinDescentInventory,
} from './fixtures/verify-spin-descent.ts';

it('distinguishes the centers of the two nonabelian order-16 Spin controls', () => {
  for (const [dimension, partition, center] of [
    [18, [9, 5, 3, 1], [4]],
    [16, [7, 5, 3, 1], [2, 2]],
  ] as const) {
    const c = unipotentClasses(rootdatum('spin', dimension), 3).classes.find(
      (entry) => entry.partition.join(',') === partition.join(','),
    )!;
    expect(c.componentGroupOrder).toBe(16);
    expect(c.componentGroupIsAbelian).toBe(false);
    expect(c.componentGroupCenterInvariantFactors).toEqual(center);
  }
});

it('descends regular Spin classes with the field and graph action on the center', () => {
  for (const [dimension, split, twisted] of [
    [10, [2, 4], [4, 2]],
    [12, [4, 4], [2, 2]],
    [14, [2, 4], [4, 2]],
    [16, [4, 4], [2, 2]],
    [18, [2, 4], [4, 2]],
  ] as const) {
    for (const [family, expected] of [
      ['spin', split],
      ['spin-', twisted],
    ] as const) {
      const uc = unipotentClasses(rootdatum(family, dimension), 3);
      const regular = uc.classes.findIndex((c) => c.dimBu === 0);
      expect([uc.rationalClassCounts(3)[regular], uc.rationalClassCounts(9)[regular]]).toEqual(
        expected,
      );
    }
  }
});

it('retains the half-spin central quotient during descent', () => {
  const uc = unipotentClasses(rootdatum('halfspin', 16), 3);
  const i = uc.classes.findIndex((c) => c.partition.join(',') === '7,5,3,1');
  expect(uc.classes[i].componentGroupOrder).toBe(8);
  expect(uc.classes[i].componentGroupCenterInvariantFactors).toEqual([2]);
  expect(uc.rationalClassCounts(3)[i]).toBe(5);
  expect(uc.rationalClassCounts(9)[i]).toBe(5);
});

// Independent natural-representation Clifford algebra: e_i^2=1, e_i e_j=-e_j e_i.
// Bit zero is the scalar sign; the other bits select natural basis vectors.
function cliffordMultiply(a: bigint, b: bigint): bigint {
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

function cliffordControl(partition: readonly number[], halfspin: boolean, outer: boolean) {
  const volumes: bigint[] = [];
  let offset = 0n;

  for (const size of partition) {
    volumes.push((((1n << BigInt(size)) - 1n) << offset) << 1n);
    offset += BigInt(size);
  }

  const words = [0n];
  let evenWords = [0n];

  for (let subset = 1; subset < 2 ** partition.length; subset++) {
    let word = 0n;
    let length = 0;

    for (let i = 0; i < partition.length; i++) {
      if ((subset & (1 << i)) !== 0) {
        word = cliffordMultiply(word, volumes[i]);
        length++;
      }
    }

    words.push(word);

    if (length % 2 === 0) {
      evenWords.push(word);
    }
  }

  const volume = words.at(-1)!;
  const canonical = (word: bigint): bigint => {
    if (halfspin) {
      const other = cliffordMultiply(word, volume);

      if (other < word) {
        return other;
      }
    }

    return word;
  };
  evenWords = [...new Set(evenWords.flatMap((word) => [canonical(word), canonical(word ^ 1n)]))];
  const multiply = (a: bigint, b: bigint): bigint => canonical(cliffordMultiply(a, b));
  const center = evenWords.filter((a) => evenWords.every((b) => multiply(a, b) === multiply(b, a)));
  const centerOrders = center
    .map((a) => {
      let power = a;
      let order = 1;

      while (power !== 0n) {
        power = multiply(power, a);
        order++;
      }

      return order;
    })
    .sort((a, b) => a - b);
  const unseen = new Set(evenWords);
  let classes = 0;

  for (const a of evenWords) {
    if (!unseen.has(a)) {
      continue;
    }

    classes++;

    for (const x of evenWords) {
      const inverse = evenWords.find((y) => multiply(x, y) === 0n)!;
      let frobenius = x;

      // The outer sign character negates the first odd-block volume.
      if (outer && (x & 2n) !== 0n) {
        frobenius ^= 1n;
      }

      unseen.delete(multiply(multiply(inverse, a), frobenius));
    }
  }

  return { order: evenWords.length, centerOrders, classes };
}

// Springer, Thm 4.11: A(regular)=Z(G). Its rational count is
// |X/(Q+(q*sigma-1)X)|, using the full integral Frobenius rather than rank parity.
function centerDescentCount(uc: api.UnipotentClasses, q: number): number {
  const group = uc.group;
  const images = Array.from({ length: group.rank }, (_, j) => {
    const row = Array.from({ length: group.rank }, (_, k) => Number(k === j));
    let image = row;

    if (uc.coset !== undefined) {
      image = [...uc.coset.actCharacter(row)];
    }

    return image.map((x, k) => q * x - row[k]);
  });
  const quotient = new IntegerLattice([...group.simpleroots, ...images], group.rank).quotient;
  return Number(quotient.torsion.reduce((a, b) => a * b, 1n));
}

it('enumerates centers and Frobenius-twisted conjugacy independently in the Clifford algebra', () => {
  for (const [dimension, partition, centerOrders, ordinary, outer] of [
    [9, [5, 3, 1], [1, 2], 5, 5],
    [16, [7, 5, 3, 1], [1, 2, 2, 2], 10, 8],
    [18, [9, 5, 3, 1], [1, 2, 4, 4], 10, 8],
  ] as const) {
    const direct = cliffordControl(partition, false, false);
    expect(direct.centerOrders).toEqual(centerOrders);
    expect(direct.classes).toBe(ordinary);
    expect(cliffordControl(partition, false, true).classes).toBe(outer);

    for (const family of ['spin', 'spin-'] as const) {
      if (dimension % 2 !== 0 && family === 'spin-') {
        continue;
      }

      const uc = unipotentClasses(rootdatum(family, dimension), 3);
      const i = uc.classes.findIndex((c) => c.partition.join(',') === partition.join(','));
      expect(uc.classes[i].componentGroupOrder).toBe(direct.order);
      const centerSize = uc.classes[i].componentGroupCenterInvariantFactors!.reduce(
        (a, b) => a * b,
        1,
      );
      expect(centerSize).toBe(centerOrders.length);

      for (const q of [3, 9]) {
        // On these even-dimensional supports, the full center injects into A(u).
        // Its integral descent detects the outer sign without reusing the provider formula.
        let action = false;

        if (dimension % 2 === 0) {
          action = centerDescentCount(uc, q) === 2;
        }

        expect(uc.rationalClassCounts(q)[i]).toBe(
          cliffordControl(partition, false, action).classes,
        );
      }
    }
  }

  const quotient = cliffordControl([7, 5, 3, 1], true, false);
  expect(quotient).toEqual({ order: 8, centerOrders: [1, 2], classes: 5 });
});

it('validates fields, preserves geometric data and freezes descent results', () => {
  const group = rootdatum('spin', 10);
  const generic = unipotentClasses(group);
  const before = generic.classes;
  expect(generic.rationalClassCounts(3n)).toEqual(
    unipotentClasses(group, 3).rationalClassCounts(3),
  );
  expect(Object.isFrozen(generic.rationalClassCounts(9))).toBe(true);
  expect(Object.isFrozen(generic.classes[0].componentGroupCenterInvariantFactors)).toBe(true);
  expect(generic.classes).toBe(before);

  for (const q of [0, 1, 6, 12, 2.5, 2, 4]) {
    expect(() => generic.rationalClassCounts(q)).toThrow(RangeError);
  }

  expect(() => unipotentClasses(group, 3).rationalClassCounts(5)).toThrow(/characteristic/);
  const even = unipotentClasses(group, 2);
  expect(even.rationalClassCounts(2)).toEqual(
    unipotentClasses(rootdatum('pso', 10), 2).rationalClassCounts(2),
  );
  expect(Object.isFrozen(even.rationalClassCounts(2))).toBe(true);
  expect(unipotentClasses(rootdatum('gl', 3)).rationalClassCounts(3)).toEqual([1, 1, 1]);
});

it('checks regular descent against the full integral root lattice at held-out fields', () => {
  for (const [family, dimensions] of [
    ['spin', [7, 10, 12, 14, 16, 18]],
    ['spin-', [10, 12, 14, 16, 18]],
    ['halfspin', [8, 12, 16]],
  ] as const) {
    for (const dimension of dimensions) {
      const input = rootdatum(family, dimension);
      const uc = unipotentClasses(input);
      const regular = uc.classes.findIndex((c) => c.dimBu === 0);

      for (const q of [3, 9, 27, 81, 5, 25, 125, 625]) {
        const expected = centerDescentCount(uc, q);
        expect(uc.rationalClassCounts(q)[regular]).toBe(expected);
      }
    }
  }
});

it('preserves descent under lattice shears and distinguishes half-spin very-even orientations', () => {
  const group = rootdatum('halfspin', 12);
  const uc = unipotentClasses(group, 3);
  const shear = new RootDatum(
    group.simpleroots.map((row) => row.map((x, i) => (i === 1 ? x + row[0] : x))),
    group.simplecoroots.map((row) => row.map((x, i) => (i === 0 ? x - row[1] : x))),
  );
  expect(unipotentClasses(shear, 3).rationalClassCounts(3)).toEqual(uc.rationalClassCounts(3));
  const swap = <T>(rows: readonly T[]): T[] => [rows[1], rows[0], ...rows.slice(2)];
  const other = unipotentClasses(
    new RootDatum(swap(group.simpleroots), swap(group.simplecoroots)),
    3,
  );
  const counts = uc.rationalClassCounts(3);
  const otherCounts = other.rationalClassCounts(3);

  for (let i = 0; i < uc.classes.length; i++) {
    if (/[+-]$/.test(uc.classes[i].name)) {
      expect(counts[i] + otherCounts[i]).toBe(3);
    } else {
      expect(counts[i]).toBe(otherCounts[i]);
    }
  }
});

const fixture = readFixture(
  'spin-descent.json',
  new URL('./fixtures/oracles/spin-descent.json', import.meta.url),
);

type SpinDescentCase = (typeof fixture.cases)[number];
type SpinDescentSummary = ReturnType<typeof verifySpinDescentCase>;
const verifiedCases = new Map<SpinDescentCase, SpinDescentSummary>();

// Aggregate counts and named cases share the same exact verification. Filtering
// either test still computes its requested cases, independently of test order.
function verifiedCase(entry: SpinDescentCase): SpinDescentSummary {
  let summary = verifiedCases.get(entry);

  if (summary === undefined) {
    summary = verifySpinDescentCase(api, entry);
    verifiedCases.set(entry, summary);
  }

  return summary;
}

it('pins the complete Spin descent oracle matrix with explicit discrepancy counts', () => {
  verifySpinDescentInventory(fixture);
  const summaries = fixture.cases.map(verifiedCase);
  expect(summaries.reduce((n, s) => n + s.classes, 0)).toBe(2680);
  expect(summaries.reduce((n, s) => n + s.centerContrasts, 0)).toBe(200);
  expect(summaries.reduce((n, s) => n + s.countContrasts, 0)).toBe(25);
}, 60_000);

for (const e of fixture.cases) {
  it(`${e.family}${e.dimension} q=${e.fieldSize}: exact component-center and rational-count fields`, () => {
    verifiedCase(e);
  });
}

it('checks every surviving Clifford cover in the fixture ranks independently', () => {
  for (const e of fixture.cases) {
    if (e.fieldSize !== 3 || e.family === 'spin-') {
      continue;
    }

    const uc = unipotentClasses(rootdatum(e.family, e.dimension), 3);

    for (let i = 0; i < uc.classes.length; i++) {
      const c = uc.classes[i];
      const odd = c.partition.filter((part) => part % 2 !== 0);

      if (odd.length === 0 || new Set(odd).size !== odd.length) {
        continue;
      }

      const model = cliffordControl(odd, e.family === 'halfspin', false);
      expect(model.order).toBe(c.componentGroupOrder);
      const factors = c.componentGroupCenterInvariantFactors!;
      expect(factors.reduce((a, b) => a * b, 1)).toBe(model.centerOrders.length);
      expect(factors.at(-1) ?? 1).toBe(model.centerOrders.at(-1));
      expect(uc.rationalClassCounts(9)[i]).toBe(model.classes);
    }
  }
});

it('labels Spin B rational classes using the independent Clifford conjugacy counts', () => {
  for (const partition of [
    [5, 3, 1],
    [9, 5, 1],
    [9, 7, 5, 3, 1],
  ] as const) {
    const dimension = partition.reduce((a, b) => a + b, 0);
    const direct = cliffordControl(partition, false, false);
    const uc = unipotentClasses(rootdatum('spin', dimension), 3);
    const i = uc.classes.findIndex((c) => c.partition.join(',') === partition.join(','));
    expect(uc.classes[i].componentGroupOrder).toBe(direct.order);
    expect(direct.centerOrders).toEqual([1, 2]);
    for (const q of [3, 9, 27]) {
      expect(uc.rationalClassesAt(q).filter(([c]) => c === i)).toHaveLength(direct.classes);
      expect(
        uc.rationalClassNamesAt(q).filter((_, j) => uc.rationalClassesAt(q)[j][0] === i),
      ).toHaveLength(direct.classes);
    }
    expect(cliffordControl(partition, false, true).classes).toBe(direct.classes);
  }
});

it('keeps the Spin15 quaternion component distinct from the source dihedral diagnostic', () => {
  let offset = 0n;
  const volumes = [9, 5, 1].map((size) => {
    const volume = (((1n << BigInt(size)) - 1n) << offset) << 1n;
    offset += BigInt(size);
    return volume;
  });

  // All three noncentral even products square to the scalar -1. With their
  // negatives these are six elements of order four: Q8, rather than D8.
  for (const [i, j] of [
    [0, 1],
    [0, 2],
    [1, 2],
  ] as const) {
    const word = cliffordMultiply(volumes[i], volumes[j]);
    expect(cliffordMultiply(word, word)).toBe(1n);
    expect(cliffordMultiply(word ^ 1n, word ^ 1n)).toBe(1n);
  }

  const metadata = readFixture(
    'spin-b-class-metadata.json',
    new URL('./fixtures/oracles/spin-b-class-metadata.json', import.meta.url),
  );
  const entry = requiredFixture(
    metadata.cases.find((c) => c.family === 'spin' && c.dimension === 15 && c.characteristic === 0),
  );
  const support = entry.classes.findIndex((c) => c.partition.join(',') === '9,5,1');
  expect(entry.referenceDiagnostics[support].elementOrders).toEqual([
    [1, 1],
    [2, 5],
    [4, 2],
  ]);
  const uc = unipotentClasses(rootdatum('spin', 15), 3);
  expect(uc.classes[support].componentGroupCenterInvariantFactors).toEqual([2]);
  expect(uc.classes[support].componentCharacterNames?.at(-1)).toBe('z=-1');
  expect(uc.rationalClassesAt(9).filter(([c]) => c === support)).toHaveLength(5);
});
