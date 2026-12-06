// Jean Michel & Goetz Pfeiffer (C) 1994-2012 (upstream weylbc notice).
// B/C data follow MIT Chevie.jl. Copyright (c) 2025 Jean Michel and contributors.
import type { ClassicalSpringerData } from './springer/ClassicalSpringer.js';
import { type ClassicalFamilyData, bipartitionName } from './ClassicalFamily.js';
import { bipartitions, classicalSymbols } from './characters/ClassicalSymbols.js';
import { signedCharacterData } from './characters/SignedCharacters.js';

/**
 * Attach signed Weyl characters, unipotent symbols and Fourier-series indices to
 * B/C Springer data. Odd characteristic retains the principal unipotent restriction;
 * characteristic two retains the blocks selected by the symbol defect |2d-1|.
 * Relative character and signed-cycle orders agree with springer.series.
 */
export function classicalBCFamilyData(
  type: 'B' | 'C',
  rank: number,
  characteristic: number,
  springer: ClassicalSpringerData,
): ClassicalFamilyData {
  const symbols = classicalSymbols(rank);

  return {
    rank,
    positiveRoots: rank * rank,
    springer,
    symbols,
    series: springer.series.map((ss) => ({
      weyl: signedCharacterData(ss.relativeRank),
      positiveRoots: ss.relativeRank ** 2,
      // XSP(4,2) defect d corresponds to unipotent-symbol defect |2d-1|.
      // Both use the same relative bipartition order. In odd characteristic
      // only the principal Springer series has a nonzero restriction.
      almostCharacterRows: symbols.flatMap((symbol, i) => {
        if (characteristic === 2 && symbol.defect === Math.abs(2 * ss.defect - 1)) {
          return [i];
        }

        if (characteristic !== 2 && ss.defect === 1 && symbol.defect === 1) {
          return [i];
        }

        return [];
      }),
      rowBipartitions: bipartitions(ss.relativeRank),
      rowNames: bipartitions(ss.relativeRank).map(
        (pair) => `${type}${ss.relativeRank}:${bipartitionName(pair)}`,
      ),
    })),
  };
}
