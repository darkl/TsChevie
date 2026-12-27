import { expect, it } from 'vitest';
import {
  LaurentPolynomial as Poly,
  q,
  splitF4Catalog,
  subspets,
  twistings,
  type F4ParameterDomain,
  type SplitF4Field,
  type SplitF4Catalog,
} from '../src/index.js';
import {
  semisimpleDegrees,
  semisimpleElements,
  regularElements,
  weylClasses,
} from './fixtures/F4Semisimple.ts';

import { bases, polynomials, centralizerTypes } from './fixtures/F4Centralizers.ts';

const one = Poly.of(1),
  zero = Poly.of(0);
const phi = [
  q.sub(1),
  q.add(1),
  q.pow(2).add(1),
  q.pow(2).add(q).add(1),
  q.pow(2).sub(q).add(1),
  q.pow(4).add(1),
  q.pow(4).sub(q.pow(2)).add(1),
];
const order = [2, 6, 8, 12].reduce((f, i) => f.mul(q.pow(i).sub(1)), q.pow(24));

function expectedDegrees(residue: number) {
  const result = new Map<string, Poly>();
  for (const [key, residues, coefficients] of semisimpleDegrees) {
    if (residues.includes(residue)) {
      const degree = [...key].reduce((d, n, i) => d.mul(phi[i].pow(Number(n))), one);
      result.set(degree.toString(), new Poly(coefficients));
    }
  }
  return result;
}

// Work over Z[q] with a common denominator |W| in all class sums.
function scaled(family: F4ParameterDomain) {
  const m = family.multiplicity;
  return m.numerator.mul(1152n).divExact(m.denominator);
}

function actualDegrees(g: SplitF4Catalog) {
  const result = new Map<string, Poly>();
  for (const series of g.series) {
    const key = series.semisimpleDegree.toString();
    result.set(key, (result.get(key) ?? zero).add(scaled(series)));
  }
  return result;
}

function elementCount(residue: number, table: typeof semisimpleElements) {
  const row = table.find(([rs]) => rs.includes(residue))!;
  return new Poly(row[1].split(' ').map(BigInt));
}

function totals(classes: SplitF4Catalog['classes']) {
  let count = zero,
    mass = zero;
  for (const column of classes) {
    expect(column.classSize.mul(column.centralizerOrder)).toEqual(order);
    count = count.add(scaled(column));
    mass = mass.add(scaled(column).mul(column.classSize));
  }
  return [count.divExact(1152), mass.divExact(1152)];
}

const residues: readonly SplitF4Field['qMod12'][] = [1, 2, 3, 4, 5, 7, 8, 9, 11];
for (const qMod12 of residues) {
  it(`reproduces Lübeck's semisimple degree and class polynomials at q ≡ ${qMod12} mod 12`, () => {
    const g = splitF4Catalog({ qMod12 });
    expect(g.order).toEqual(order);
    expect(actualDegrees(g)).toEqual(expectedDegrees(qMod12));
    expect(totals(g.classes)).toEqual([q.pow(4), elementCount(qMod12, semisimpleElements)]);
    const regular = g.classes.filter((c) => c.dimension === 4);
    let count = new Poly([3, -3, 2, -2, 1]);
    if (qMod12 % 2 === 0) {
      count = new Poly([1, -2, 2, -2, 1]);
    }
    expect(regular).toHaveLength(25);
    expect(totals(regular)).toEqual([count, elementCount(qMod12, regularElements)]);
    expect(new Set(g.classes.map((f) => f.id)).size).toBe(g.classes.length);
    expect(g.series.map((s) => s.multiplicity)).toEqual(g.classes.map((c) => c.multiplicity));
  });
}

// Identify Weyl classes by conjugation, including distinct long and short
// classes with the same characteristic polynomial and centralizer size.
function torusNumbers(g: SplitF4Catalog) {
  const numbers = new Map<string, number>();
  const { group } = g;
  for (const [index, [word, size, order]] of weylClasses.entries()) {
    const expanded = word.flatMap((i) => (i === 0 ? [0, 1, 2, 3] : [i - 1]));
    const reference = subspets(group, [], expanded);
    expect(reference.order).toBe(order);
    const pending = [
      group.roots.map((_, i) => expanded.reduce((x, s) => group.generators[s][x], i)),
    ];
    const previous = numbers.size;
    for (const p of pending) {
      // The four simple roots are the identity basis on the ordinary side.
      const key = p
        .slice(0, 4)
        .map((i) => group.roots[i])
        .join();
      if (numbers.has(key)) {
        continue;
      }
      numbers.set(key, index + 1);
      for (const s of group.generators) {
        pending.push(s.map((i) => s[p[i]]));
      }
    }
    expect(numbers.size - previous).toBe(size);
    expect(numbers.get(reference.F.join())).toBe(index + 1);
  }
  for (const c of g.classes.filter((c) => c.dimension === 4)) {
    const n = numbers.get(c.centralizer.F.join())!;
    expect(c.actions.length * weylClasses[n - 1][1]).toBe(1152);
  }
  return numbers;
}

it('matches all 101 published centralizers by embedding and fusion before checking their counts', () => {
  const first = splitF4Catalog({ qMod12: 1 });
  const numbers = torusNumbers(first);
  const simple = bases.map(
    (base) =>
      subspets(
        first.group,
        base.map((i) => i - 1),
      ).simpleRootIndices,
  );
  const reference = new Map(
    centralizerTypes.map(([i, k, fusion, counts]) => [
      simple[i - 1].join() + ':' + fusion.join(),
      { label: [i, 1, k].join(), counts },
    ]),
  );
  expect(reference.size).toBe(101);
  const identified = new Map<string, string>();
  for (const [index, qMod12] of residues.entries()) {
    const g = splitF4Catalog({ qMod12 });
    const expected = new Map<string, Poly>();
    for (const { label, counts } of reference.values()) {
      if (counts[index] !== 0) {
        expected.set(label, new Poly(polynomials[counts[index]]));
      }
    }
    const actual = new Map<string, Poly>();
    for (const family of g.classes) {
      const c = family.centralizer;
      let label = identified.get(family.id);
      if (label === undefined) {
        const fusion = twistings(c, [])
          .map((t) => numbers.get(t.F.join())!)
          .sort((a, b) => a - b);
        const key = c.simpleRootIndices.join() + ':' + fusion.join();
        expect(reference.has(key), family.id + ' -> ' + key).toBe(true);
        label = reference.get(key)!.label;
        identified.set(family.id, label);
      }
      actual.set(label, scaled(family));
    }
    expect(actual).toEqual(expected);
  }
  expect(new Set(identified.values()).size).toBe(101);
});

it('keeps the embedded root lengths and the two possible order-three returns separate', () => {
  const g = splitF4Catalog({ qMod12: 1 });
  expect(new Set(g.classes.map((c) => c.centralizer.simpleRootIndices.join()))).toHaveLength(20);
  for (const rows of [g.classes, g.series]) {
    const a1 = rows.filter((c) => c.centralizer.W.N === 1 && c.centralizer.order === 1);
    expect(a1.map((c) => c.lengths[0]).sort()).toEqual(['long', 'short']);
    expect(a1[0].centralizer.simpleRootIndices).not.toEqual(a1[1].centralizer.simpleRootIndices);
  }
  for (const qMod12 of residues) {
    const f = splitF4Catalog({ qMod12 });
    const cubic = f.classes.filter((c) => c.componentOrder === 3);
    const quartic = f.series.filter((c) => c.componentOrder === 4);
    if (qMod12 % 3 === 0) {
      expect(cubic).toHaveLength(0);
    } else {
      expect(cubic.map((c) => c.centralizer.order)).toEqual([qMod12 % 3]);
      expect(cubic[0].charts.map((x) => x.mark)).toEqual([1, 2]);
      expect(cubic[0].multiplicity.equals(1)).toBe(true);
    }
    if (qMod12 % 2 === 0) {
      expect(quartic).toHaveLength(0);
    } else {
      expect(quartic[0].charts.map((x) => x.mark)).toEqual([1, 3]);
      expect(quartic[0].centralizer.order).toBe(((qMod12 % 4) + 1) / 2);
      expect(quartic[0].multiplicity.equals(1)).toBe(true);
    }
  }
});
