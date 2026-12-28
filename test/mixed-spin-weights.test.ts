import { expect, it } from 'vitest';
import * as api from '../src/index.js';
import { bipartitions } from '../src/unipotent/classical/characters/ClassicalSymbols.js';
import { signedCycleCentralizer } from '../src/unipotent/classical/characters/SignedCharacters.js';
import { mixedOrder } from '../src/unipotent/class-functions/irreducible/mixed/MixedSpinOrder.js';
import { chainSubgroup } from '../src/unipotent/class-functions/irreducible/mixed/MixedSpinCalibration.js';
import { subgroupSpinor } from '../src/unipotent/class-functions/selection/spin/Subgroup.js';
import { connected } from '../src/unipotent/class-functions/selection/spin/Comparisons.js';

const { ClassicalSymbol, CyclotomicNumber, Rational } = api;

function parameter(symbol: api.SymbolRows, k: number): api.MixedSpinParameter {
  return {
    symbol,
    multiplier: new Rational(0),
    exceptional: {
      phase: new Rational(1, 4),
      partition: Array.from({ length: k }, (_, j) => k - j),
    },
  };
}

it('keeps the two length-one chains distinct on the calibration subgroup', () => {
  for (const field of [3, 5, 7, 9]) {
    const order = mixedOrder(field, parameter([[0, 1, 2], []], 4));
    const entries = [...chainSubgroup(order, 3, 1)];
    expect(entries.length).toBe(16);
    expect(entries[0].lengths).toEqual([13, 9, 5, 1, 1]);
    const active = entries.filter((e) => e.starting);
    expect(active.map((x) => x.eigenvalues)).toEqual([
      [-1, -1, -1, 1, -1],
      [-1, -1, -1, -1, 1],
    ]);
    const two = (-1) ** ((field * field - 1) / 8);
    expect(active.map((x) => x.mark)).toEqual([two, 1]);
    expect(active.map((x) => subgroupSpinor(x, field % 8))).toEqual([two, 1]);
    expect(active[0].primary).toEqual(active[1].primary);
  }
});

it('retains both translates of a later D primitive with two repeated lengths', () => {
  // d=6, k=9 gives i=15 and j=3. At q=5 the order-four slot
  // contributes −1 on vector −I, and each individual swap negates.
  const order = mixedOrder(5, parameter([[0, 1, 2, 3, 4, 5], []], 9));
  const entries = [...chainSubgroup(order, 6, -1)];
  expect(entries).toHaveLength(512);
  const active = entries.filter((x) => x.starting);
  expect(active).toHaveLength(8);
  for (const a of active) {
    const opposite = active.find((b) => b.eigenvalues.every((x, j) => x === -a.eigenvalues[j]));
    expect(opposite?.mark).toBe(a.mark);
    expect(subgroupSpinor(a, 5)).toBe(a.mark);
  }
});

// The first later D line for core 3 is d=4. Its chains 13,9,5,1
// split here into two rank-seven spaces, with a (9,5) transposition
// past the shortest chain. The two swaps preserve the spinor.
it('supplies both D columns for a noncentral chain subgroup element', () => {
  const order = mixedOrder(5, parameter([[0, 1, 2, 3], []], 3));
  const entries = [...chainSubgroup(order, 4, 1)];
  const test = entries.find((x) => x.eigenvalues.join() === '1,-1,-1,1')!;
  expect(test.lengths).toEqual([13, 9, 5, 1]);
  expect(subgroupSpinor(test, 5)).toBe(1);
  expect(connected(test.primary, 5, 'subgroup')).toEqual({
    column: { plusOne: '(13,1)(2)', minusOne: '95(2)' },
    comparisons: [],
  });
});

interface MatrixColumn {
  readonly norm: bigint;
  readonly entries: Map<string, api.CyclotomicNumber>;
}

// At odd total the primitive uses the difference colour for d=3.
// At negative interchange the two ordinary D forks have disappeared.
it('recovers orthogonal exterior columns across all defects at odd total and negative interchange', () => {
  for (const [rank, parity] of [
    [3, 1],
    [4, 1],
    [4, 0],
  ] as const) {
    const symbols = new Set<string>();
    const columns = new Map<string, MatrixColumn>();
    for (let d = parity; d * d <= 4 * rank + parity; d += 2) {
      for (const b of bipartitions(rank - Math.floor((d * d) / 4))) {
        const symbol = ClassicalSymbol.fromBipartition(b, d);
        const key = symbol.toString();
        if (symbols.has(key) || symbol.rows[0].join() === symbol.rows[1].join()) {
          continue;
        }
        symbols.add(key);
        const row = api.mixedSpinCharacter(3, parameter(symbol.rows, 1));
        for (const word of row.weights) {
          const c = JSON.stringify([word.index, word.seedSign, word.c]);
          const column = columns.get(c) ?? {
            norm: signedCycleCentralizer(word.c),
            entries: new Map<string, api.CyclotomicNumber>(),
          };
          column.entries.set(key, word.coefficient.mul(column.norm));
          columns.set(c, column);
        }
      }
    }
    expect(columns.size).toBe(symbols.size);
    for (const a of columns.values()) {
      for (const b of columns.values()) {
        let dot = CyclotomicNumber.of(0);
        for (const [key, m] of a.entries) {
          dot = dot.add(m.mul(b.entries.get(key) ?? 0));
        }
        expect(dot.toBigInt()).toBe(BigInt(Number(a === b)) * a.norm);
      }
    }
  }
});
