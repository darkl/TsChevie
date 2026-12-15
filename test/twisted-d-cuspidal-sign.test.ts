import { expect, it } from 'vitest';
import { ClassicalSymbol, MultivariateLaurentPolynomial as P } from '../src/index.js';
import { typeBCharacterEvaluator } from '../src/hecke/characters/TypeBCharacterValues.js';
import type { Bipartition } from '../src/unipotent/classical/characters/ClassicalSymbols.js';
import { signedCharacter } from '../src/unipotent/classical/characters/SignedCharacters.js';
import { twistedDCharacterBasis } from '../src/unipotent/type-d/TwistedDSymbols.js';
import { twistedDComparisonSign } from '../src/unipotent/type-d/TypeDNormalization.js';

// Shoji, Generalized Green functions II, §§2.5–2.8 and (2.10.1).
// Model each Jordan block over F2 before changing rational structure.
// Row i of its alternating form is a bit mask. Compute it from (2.5.3).
function flagBlock(p: number) {
  const n = 2 * p;
  const bit = (i: number) => 1 << (i - 1);
  const u = (x: number) => x ^ (x >>> 1);
  const gram = Array<number>(n + 1).fill(0);
  for (let i = p; i >= 1; i--) {
    for (let j = p + 1; j <= n; j++) {
      if (i + j === n + 1 || (i + j > n + 1 && Boolean((gram[i] ^ gram[i + 1]) & bit(j - 1)))) {
        gram[i] |= bit(j);
        gram[j] |= bit(i);
      }
    }
  }
  const Q = (x: number) => {
    let value = Number(Boolean(x & bit(p)));
    for (let i = 1; i <= p; i++) {
      if ((x & bit(i)) === 0) continue;
      for (let j = p + 1; j <= n; j++) {
        if (x & gram[i] & bit(j)) value ^= 1;
      }
    }
    return value;
  };
  for (let i = 1; i <= n; i++) {
    for (let j = i; j <= n; j++) {
      const x = bit(i) | bit(j);
      expect(Q(u(x))).toBe(Q(x));
    }
  }
  const flag = [bit(n)];
  while (flag.length <= p) flag.push(u(flag.at(-1)!));
  for (const [i, x] of flag.slice(0, p).entries()) {
    expect(x & (bit(n - i) - 1)).toBe(0);
    expect(x & bit(n - i)).toBe(bit(n - i));
    expect(Q(x)).toBe(0);
    for (const y of flag.slice(0, p)) expect(Q(x ^ y)).toBe(0);
  }
  // Last pivot has nonzero pairing with the first vector, giving a negative cycle.
  expect(Q(flag[0] ^ flag[p])).toBe(1);
  return { flag, u };
}

it('marks the nonsplit rational flag by twisting only the last plane on (14,10,6,2)', () => {
  for (const p of [7, 5, 3]) flagBlock(p);
  const { flag, u } = flagBlock(1);
  // Rational partial flag stops at dimension 15. The two completions are exchanged.
  expect(u(flag[0])).toBe(flag[1]);
  expect(u(flag[1])).toBe(flag[0]);
  expect(flag[1]).not.toBe(flag[0]);
});

// Use the folded principal Hecke traces and the ordered Fourier row alone.
// This has no IC signs or Springer values as input.
it.each([
  { rank: 4, cycles: [3], principal: 4, surviving: 2, degree: 2, sign: 1 },
  { rank: 16, cycles: [7, 5, 3], principal: 56, surviving: 8, degree: 20, sign: -1 },
])(
  'recovers the complete nonsplit D$rank cuspidal bitrace on the marked class',
  ({ rank, cycles, principal, surviving, degree, sign }) => {
    const q = P.variable('q'),
      minus = P.of(-1);
    const trace = typeBCharacterEvaluator([q.pow(2), minus], [q, minus]);
    const basis = twistedDCharacterBasis(rank);
    const [source] = basis.almostSeries.at(-1)!;
    const family = basis.families.find((f) => f.characterIndices.includes(source))!;
    const singles = Array.from({ length: 2 * Math.sqrt(rank) }, (_, i) => i);
    expect(basis.almostSymbols[source]).toEqual(rank === 4 ? [[], singles] : [singles, []]);
    const weights = family.fourier[family.characterIndices.indexOf(source)];
    const partition = (row: readonly number[]) =>
      row
        .map((x, i) => x - i)
        .reverse()
        .filter((x) => x > 0);
    const column: Bipartition = [[], cycles];
    let count = 0,
      visible = 0,
      sum = P.of(0);
    for (const [j, index] of family.characterIndices.entries()) {
      const symbol = basis.symbols[index];
      if (symbol.defect !== 2) continue;
      count++;
      const pair: Bipartition = [partition(symbol.rows[0]), partition(symbol.rows[1])];
      expect(ClassicalSymbol.fromBipartition(pair, 2)).toEqual(symbol);
      const value = trace(pair, column);
      expect(value.evaluate({ q: 1 }).equals(signedCharacter(pair, column))).toBe(true);
      if (value.isZero) continue;
      visible++;
      const term = value.mul(weights[j]);
      expect(term.mul(surviving).equals(q.pow(degree).mul(sign))).toBe(true);
      sum = sum.add(term);
    }
    expect([count, visible]).toEqual([principal, surviving]);
    expect(sum.toCanonical(['q'])).toEqual([[[degree], String(sign)]]);
    expect(twistedDComparisonSign(Math.sqrt(rank))).toBe(sign);
  },
  30000,
);
