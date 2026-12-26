import { expect, it } from 'vitest';
import * as api from '../src/index.js';
import { bipartitions } from '../src/unipotent/classical/characters/ClassicalSymbols.js';

const { ClassicalSymbol, CyclotomicNumber, graphSpinCharacter } = api;
type Sign = 1 | -1;
function symbols(rank: number, delta: Sign): api.ClassicalSymbol[] {
  const list: api.ClassicalSymbol[] = [];
  for (let h = 0; h * h <= rank; h++) {
    if ((-1) ** h !== delta) {
      continue;
    }
    for (const pair of bipartitions(rank - h * h)) {
      const s = ClassicalSymbol.fromBipartition(pair, 2 * h);
      if (!list.some((t) => s.equals(t))) {
        list.push(s);
      }
    }
  }
  return list;
}

it('recovers the even exterior space, including each fixed orbit only once', () => {
  const counts = [
    [1, 0],
    [1, 1],
    [3, 2],
    [5, 5],
    [12, 10],
    [20, 20],
    [39, 36],
    [65, 65],
    [115, 110],
  ];
  for (const [rank, pair] of counts.entries()) {
    expect([symbols(rank, 1).length, symbols(rank, -1).length]).toEqual(pair);
  }
});

// The columns indexed by (p,w) are orthogonal of norm squared
// z_w. The test includes both new primitive lines in rank four.
it('has exact integral Gram matrices on both Witt signs through the first primitive additions', () => {
  for (const rank of [1, 2, 3, 4, 5]) {
    for (const delta of [1, -1] as const) {
      const basis = symbols(rank, delta);
      const columns = new Map<string, { z: bigint; entries: Map<number, api.CyclotomicNumber> }>();
      for (const [i, s] of basis.entries()) {
        const row = graphSpinCharacter(3, { symbol: s.rows });
        expect(row.delta).toBe(delta);
        for (const term of row.weights) {
          const key = JSON.stringify([term.seedIndex, term.seedSign, term.cycles]);
          const col = columns.get(key) ?? {
            z: term.centralizer,
            entries: new Map<number, api.CyclotomicNumber>(),
          };
          col.entries.set(i, term.transition);
          columns.set(key, col);
        }
      }
      expect(columns.size).toBe(basis.length);
      for (const [x, a] of columns) {
        for (const [y, b] of columns) {
          let product = CyclotomicNumber.of(0);
          for (const [i, v] of a.entries) {
            product = product.add(v.mul(b.entries.get(i) ?? 0));
          }
          expect(product.toBigInt()).toBe(BigInt(Number(x === y)) * a.z);
        }
      }
    }
  }
});

it('sets both distinguished orders by regular values over prime and nonprime fields', () => {
  for (const q of [3, 5, 7, 9, 27]) {
    for (const symbol of [
      [[4], [0]],
      [[0, 4], []],
    ] as const) {
      const row = graphSpinCharacter(q, { symbol });
      for (const term of row.weights) {
        expect(term.seedIndex).toBe(0);
        const lengths = term.cycles.flat();
        const odd = lengths.filter((j) => j % 2 !== 0).length;
        let b = (-1) ** (4 - lengths.length);
        if (q % 4 === 3) {
          b *= (-1) ** ((4 - odd) / 2);
        }
        expect(term.regularSign).toBe(b);
        expect(term.transition.mul(term.transition)).toEqual(CyclotomicNumber.of(2));
        expect(term.transition.mul(b).toCanonical(8)).toEqual(['0', '1', '0', '-1']);
      }
    }
  }
});

it('extracts the two primitive distributions without generating all rows of rank sixteen', () => {
  for (const d of [4, 8, 12]) {
    for (const bottom of [0, 1]) {
      const row = graphSpinCharacter(5, {
        symbol: [
          Array.from({ length: d - bottom }, (_, i) => i + bottom),
          Array.from({ length: bottom }, (_, i) => i),
        ],
      });
      const term = row.weight([[], []]);
      expect(term?.seedIndex).toBe(d);
      expect(term?.seedSign).toBe((-1) ** bottom);
      expect(term?.transition.mul(2 ** (d / 2 - 1)).toBigInt()).toBe(1n);
    }
  }
  expect(() => graphSpinCharacter(4, { symbol: [[1], [0]] })).toThrow(/odd/);
  expect(() => graphSpinCharacter(3, { symbol: [[1], []] })).toThrow(/even/);
  expect(() => graphSpinCharacter(3, { symbol: [[], []] })).toThrow(/positive/);
});
