import { expect, it } from 'vitest';
import * as a from '../src/index.js';
import { classicalFourier } from '../src/unipotent/classical/characters/ClassicalSymbols.js';
import type { Bipartition } from '../src/unipotent/classical/characters/ClassicalSymbols.js';
import {
  symplecticLeviModel,
  evenLeviRow,
} from '../src/unipotent/class-functions/irreducible/SymplecticLeviModel.js';

interface SignedCycleCase {
  readonly positive: readonly number[];
  readonly negative: readonly number[];
}
const cases: readonly SignedCycleCase[] = [
  { positive: [1], negative: [] },
  { positive: [], negative: [1] },
  { positive: [1, 1], negative: [] },
  { positive: [2], negative: [] },
  { positive: [1], negative: [1] },
  { positive: [], negative: [1, 1] },
  { positive: [], negative: [2] },
];

/** Independent character formulas for W(B1), W(B2), not a Hecke/Levi calculation. */
function character(pair: Bipartition, cycles: SignedCycleCase): bigint {
  const rank = [...cycles.positive, ...cycles.negative].reduce((sum, n) => sum + n, 0);
  let gamma = 1n;
  if (cycles.negative.length % 2 !== 0) {
    gamma = -1n;
  }
  if (rank === 1) {
    if (pair[0].length === 1) {
      return 1n;
    }
    return gamma;
  }
  let permutationSign = 1n;
  if ((rank - cycles.positive.length - cycles.negative.length) % 2 !== 0) {
    permutationSign = -1n;
  }
  if (pair[0].join(',') === '2') {
    return 1n;
  }
  if (pair[1].join(',') === '2') {
    return gamma;
  }
  if (pair[0].join(',') === '1,1') {
    return permutationSign;
  }
  if (pair[1].join(',') === '1,1') {
    return gamma * permutationSign;
  }
  return BigInt(
    cycles.positive.filter((d) => d === 1).length - cycles.negative.filter((d) => d === 1).length,
  );
}

function symbols(characters: readonly a.UnipotentCharacter[]): readonly a.ClassicalSymbol[] {
  return characters.map((c) => {
    if (c.parameter.kind !== 'symbol') {
      throw new Error('This extension check requires classical symbol records');
    }
    return c.parameter.symbol;
  });
}

for (const cycles of cases) {
  it('pins the defect-three preferred extension on cycles ' + JSON.stringify(cycles), () => {
    const rank = [...cycles.positive, ...cycles.negative].reduce((sum, d) => sum + d, 0);
    const source = a.unipotentCharacters(a.rootdatum('sp', 4));
    const target = a.unipotentCharacters(a.rootdatum('sp', 2 * (rank + 2)));
    const sourceSymbols = symbols(source.characters);
    const targetSymbols = symbols(target.characters);
    const sourceFourier = classicalFourier(sourceSymbols);
    const targetFourier = classicalFourier(targetSymbols);
    const seed = sourceSymbols.findIndex((symbol) => symbol.defect === 3);
    expect(seed).toBeGreaterThanOrEqual(0);
    const factors = [
      ...cycles.positive.map((degree) => ({ size: 1, degree, sign: 1 as const })),
      ...cycles.negative.map((degree) => ({ size: 1, degree, sign: -1 as const })),
    ];
    const table = symplecticLeviModel(rank + 2, 2, factors);
    const sourceRows = source.characters.map((_, i) =>
      evenLeviRow(
        table,
        2,
        i,
        factors.map(() => [1]),
      ),
    );
    const ordinary = target.characters.map((_, j) =>
      source.characters.reduce(
        (sum, _, i) => sum.add(sourceFourier[seed][i].mul(table.scalar[sourceRows[i]][j])),
        new a.Rational(0),
      ),
    );
    const expected = new Map<string, bigint>();
    const pairs: readonly Bipartition[] = [
      [[1], []],
      [[], [1]],
    ];
    const rankTwo: readonly Bipartition[] = [
      [[2], []],
      [[1, 1], []],
      [[1], [1]],
      [[], [2]],
      [[], [1, 1]],
    ];
    let selected = pairs;
    if (rank === 2) {
      selected = rankTwo;
    }
    for (const pair of selected) {
      const symbol = a.ClassicalSymbol.fromBipartition(pair, 3);
      // Signed defect -3 is 1 modulo 4. Its alphabets are exchanged.
      // This is tensoring by sgn_CD, not by the full Coxeter sign.
      expected.set(symbol.toString(), character([pair[1], pair[0]], cycles));
    }
    for (const [i, symbol] of targetSymbols.entries()) {
      const coefficient = ordinary.reduce(
        (sum, value, j) => sum.add(value.mul(targetFourier[j][i])),
        new a.Rational(0),
      );
      expect(String(coefficient)).toBe(String(expected.get(symbol.toString()) ?? 0n));
    }
  });
}
