import { expect, it } from 'vitest';
import {
  rootdatum,
  symbolicConstant,
  symplecticInvolutionSeriesExpression,
  type SymbolRows,
} from '../src/index.js';
import { symbolFourier } from '../src/unipotent/class-functions/irreducible/ClassicalSymbolExpansion.js';
import {
  symbolFromBipartition,
  type Bipartition,
} from '../src/unipotent/classical/characters/ClassicalSymbols.js';
import { classicalClassParameter } from '../src/unipotent/classical/springer/ClassicalClassParameters.js';

// Direct finite replay of the proof. Work with each sign mate separately
// so that even rank 49 needs no inventory of orbits or Weyl characters.
function conjugate(p: readonly number[]): number[] {
  return Array.from({ length: p[0] ?? 0 }, (_, j) => p.filter((x) => x > j).length);
}

function betaSet(p: readonly number[], length: number): number[] {
  return Array.from({ length }, (_, j) => j + (p[length - j - 1] ?? 0));
}

// Use the physical rows of the (1,1) symbol, including the odd-seed swap.
// Add simultaneous shifts only to put all intervals in the same frame.
function springerSymbol(mate: Bipartition, h: 0 | 1, k: number): SymbolRows {
  const physical: Bipartition = h === 0 ? mate : [mate[1], mate[0]];
  const rows = symbolFromBipartition(physical, 1 - 2 * h);
  const shifts = k + 1 - h - rows[0].length;
  function pad(i: 0 | 1): number[] {
    return [
      ...Array.from({ length: shifts }, (_, j) => 2 * j + i),
      ...rows[i].map((x, j) => x + j + i + 2 * shifts),
    ];
  }
  return [pad(0), pad(1)];
}

function dimension(parts: readonly number[]): number {
  const squares = conjugate(parts).reduce((sum, x) => sum + x * x, 0);
  const odd = parts.filter((x) => x % 2 === 1).length;
  return (squares + odd - parts.reduce((sum, x) => sum + x, 0)) / 4;
}

function replay(k: number, transposed: boolean) {
  const singles = Array.from({ length: 2 * k }, (_, j) => j);
  const label: SymbolRows = transposed ? [[], singles] : [singles, []];
  const minimum = (k * (k - 1) * (4 * k + 1)) / 6;
  const staircase = [
    2 * k,
    ...Array.from({ length: k - 1 }, (_, i) => 2 * (k - 1 - i)).flatMap((j) => [j, j]),
  ];
  const blocks = [0, 1].map(() => ({
    count: 0,
    subsets: new Array<string>(),
    coefficients: Array<number>(2 ** k).fill(0),
  }));
  for (const { h: b, pair, weight } of symbolFourier(label, true, 4 ** k)) {
    if (b !== 0 && b !== -1) continue;
    const h = b === 0 ? 0 : 1;
    const block = blocks[h];
    block.count++;
    const rho: Bipartition = h === 0 ? [pair[1], pair[0]] : pair;
    const mate: Bipartition = [conjugate(rho[1]), conjugate(rho[0])];
    const symbol = springerSymbol(mate, h, k);
    const { partition } = classicalClassParameter(symbol, 'C', 0);
    const d = dimension(partition);
    if (d > minimum) continue;
    expect(d).toBe(minimum);
    expect(partition).toEqual(staircase);
    block.subsets.push(betaSet(rho[1], k - h).join(','));

    // Bit j-1 records a flip from the distinguished interval starting at 3j.
    // The long interval contributes the highest bit.
    let monomial = 0;
    for (let j = 1; j <= k; j++) {
      if (symbol[1].includes(3 * j)) monomial += 2 ** (j - 1);
    }
    block.coefficients[monomial] += Number(weight.mul(2 ** k).toBigInt());
  }
  return blocks;
}

// k, number of terms before taking the minimum in blocks 0 and 1.
for (const [k, first, second] of [
  [1, 2, 1],
  [2, 6, 4],
  [3, 20, 15],
  [4, 70, 56],
  [5, 252, 210],
  [6, 924, 792],
  [7, 3432, 3003],
]) {
  it('checks every staircase minimizer and signed component monomial for k = ' + k, () => {
    let choices: number[][] = [[]];
    let product = [1];
    for (let j = 1; j < k; j++) {
      choices = choices.flatMap((I) => [
        [...I, 2 * j - 1],
        [...I, 2 * j],
      ]);
      product = [...product, ...product.map((x) => -x)];
    }
    const zeros = product.map(() => 0);
    for (const transposed of [false, true]) {
      const [ordinary, twisted] = replay(k, transposed);
      expect([ordinary.count, twisted.count]).toEqual([first, second]);
      expect(ordinary.subsets.sort()).toEqual(
        choices.map((I) => [...I, 2 * k - 1].join(',')).sort(),
      );
      expect(twisted.subsets.sort()).toEqual(choices.map((I) => I.join(',')).sort());
      expect(ordinary.coefficients).toEqual([...product, ...zeros]);
      expect(twisted.coefficients).toEqual([
        ...zeros,
        ...product.map((x) => (transposed ? x : -x)),
      ]);
    }
  });
}

it('fixes the height-one ordinary seed at the two rank-one group marks', () => {
  // Waldspurger §13.1. The A row at a nonidentity unipotent of group
  // sign y is (-1 - y*q/G0)/2. Transposition reverses just the Gauss term.
  const labels: SymbolRows[] = [
    [[0, 1], []],
    [[], [0, 1]],
  ];
  for (const [t, negative] of labels.entries()) {
    for (const [i, label] of ['2(11)', '2(2)'].entries()) {
      const value = symplecticInvolutionSeriesExpression(
        rootdatum('sp', 2),
        { negative, factors: [] },
        {
          kind: 'symplectic',
          stratum: 'semisimple-cycles',
          cycles: [],
          selfDualBlocks: [
            {
              rank: 1,
              element: symbolicConstant(1),
              unipotentClass: { characteristic: 0, label },
            },
          ],
        },
      );
      const sign = i === t ? '-1/2' : '1/2';
      const opposite = i === t ? '1/2' : '-1/2';
      expect(
        value.branches.map(({ qMod4, terms }) => {
          expect(terms).toHaveLength(1);
          return [qMod4, terms[0].coefficient.toCanonical(4)];
        }),
      ).toEqual([
        [
          1,
          [
            [0, ['-1/2', '0']],
            [1, [sign, '0']],
          ],
        ],
        [
          3,
          [
            [0, ['-1/2', '0']],
            [1, ['0', opposite]],
          ],
        ],
      ]);
    }
  }
});
