import { expect, it } from 'vitest';
import { ClassicalSymbol, Rational } from '../src/index.js';
import { twistedDComparisonSign } from '../src/unipotent/type-d/TypeDNormalization.js';
import { twistedDCharacterBasis } from '../src/unipotent/type-d/TwistedDSymbols.js';
import type { TwistedDCharacterBasis } from '../src/unipotent/type-d/TwistedDSymbols.js';

function oneHooks(symbol: ClassicalSymbol): readonly ClassicalSymbol[] {
  return symbol.rows.flatMap((row, i) =>
    row.flatMap((x) => {
      if (x < 1 || row.includes(x - 1)) return [];
      const rows: [number[], number[]] = [[...symbol.rows[0]], [...symbol.rows[1]]];
      rows[i][rows[i].indexOf(x)] = x - 1;
      return [new ClassicalSymbol(rows)];
    }),
  );
}
function fourierRow(basis: TwistedDCharacterBasis, index: number) {
  const family = basis.families.find((f) => f.characterIndices.includes(index))!;
  return family.characterIndices.map((actual, j) => ({
    symbol: basis.symbols[actual],
    weight: family.fourier[family.characterIndices.indexOf(index)][j],
  }));
}
function accumulate(map: Map<string, Rational>, symbol: ClassicalSymbol, weight: Rational) {
  const k = symbol.toString(),
    next = (map.get(k) ?? new Rational(0)).add(weight);
  if (next.equals(0)) map.delete(k);
  else map.set(k, next);
}
it.each([
  [5, 1, 2],
  [6, 1, 6],
  [9, 1, 76],
  [10, 1, 148],
  [17, 2, 2],
])(
  'checks ordered Fourier/one-hook restriction in rank %i, source %i (%i edges)',
  (rank, source, expectedEdges) => {
    const big = twistedDCharacterBasis(rank),
      small = twistedDCharacterBasis(rank - 1);
    const parent = new Map(
      small.almostSeries[source].map((i) => [
        new ClassicalSymbol(small.almostSymbols[i]).toString(),
        i,
      ]),
    );
    let edges = 0;
    for (const i of big.almostSeries[source]) {
      const actual = new Map<string, Rational>(),
        expected = new Map<string, Rational>();
      for (const { symbol, weight } of fourierRow(big, i)) {
        for (const h of oneHooks(symbol)) accumulate(actual, h, weight);
      }
      for (const h of oneHooks(new ClassicalSymbol(big.almostSymbols[i]))) {
        const p = parent.get(h.toString());
        expect(p).toBeDefined();
        for (const { symbol, weight } of fourierRow(small, p!))
          accumulate(expected, symbol, weight);
        edges++;
      }
      const sorted = (m: ReadonlyMap<string, Rational>) =>
        [...m.entries()]
          .map(([k, v]) => [k, v.toString()])
          .sort((a, b) => a[0].localeCompare(b[0]));
      expect(sorted(actual)).toEqual(sorted(expected));
    }
    expect(edges).toBe(expectedEdges);
  },
  30000,
);
it('keeps the principal extension and alternates the ordered non-torus comparisons', () => {
  expect([0, 2, 4, 6, 8, 10].map(twistedDComparisonSign)).toEqual([1, 1, -1, 1, -1, 1]);
  for (const defect of [-2, 1, 3, 2.5])
    expect(() => twistedDComparisonSign(defect)).toThrow(RangeError);
});
