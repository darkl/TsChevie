import { expect, it } from 'vitest';
import { ClassicalSymbol, Rational } from '../src/index.js';
import { twistedDValueRestriction } from '../src/unipotent/type-d/TypeDNormalization.js';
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
it.each([5, 6, 9, 10])(
  'checks the ordered Fourier/one-hook identity on every D4-source row in rank %i',
  (rank) => {
    const big = twistedDCharacterBasis(rank),
      small = twistedDCharacterBasis(rank - 1);
    const parent = new Map(
      small.almostSeries[1].map((i) => [new ClassicalSymbol(small.almostSymbols[i]).toString(), i]),
    );
    let edges = 0;
    for (const i of big.almostSeries[1]) {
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
    expect(edges).toBe(({ 5: 2, 6: 6, 9: 76, 10: 148 } as const)[rank as 5 | 6 | 9 | 10]);
  },
);
it('guards a new cuspidal source rather than the relative rank above D4', () => {
  for (const rank of [4, 8, 9, 10, 15]) expect(twistedDValueRestriction(rank)).toBeUndefined();
  for (const rank of [16, 17, 36, 65])
    expect(twistedDValueRestriction(rank)).toMatch(/cuspidal source of rank 16/);
});
