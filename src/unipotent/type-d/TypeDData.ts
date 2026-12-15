// Type D value inputs follow MIT Chevie.jl Symbols.jl/Families.jl/weyld.jl.
// (C) Jean Michel, Frank Luebeck, Goetz Pfeiffer 1994-2001.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import type {
  ClassicalSpringerData,
  ClassicalSpringerSeries,
} from '../classical/springer/ClassicalSpringer.js';
import { type ClassicalFamilyData, bipartitionName } from '../classical/ClassicalFamily.js';
import { twistedDCharacterData } from './TwistedDCharacters.js';
import { twistedDComparisonSign } from './TypeDNormalization.js';
import { twistedDCharacterBasis, twistedDSymbols } from './TwistedDSymbols.js';
import {
  typeDSymbols,
  bipartitions,
  evenSignedParameters,
} from '../classical/characters/ClassicalSymbols.js';
import { evenSignedCharacterData } from './EvenSignedCharacters.js';
import { signedCharacterData } from '../classical/characters/SignedCharacters.js';

/**
 * Resolve one nonprincipal twisted D series without building the full Weyl
 * table. Its Green block keeps the split-stalk normalization. Only the
 * ordered almost character acquires the comparison sign.
 */
export function twistedDNonprincipalSeries(
  rank: number,
  characteristic: number,
  ss: ClassicalSpringerSeries,
): ClassicalFamilyData['series'][number] {
  let almostCharacterRows: readonly number[] = [];
  let almostCharacterSign: 1 | -1 = 1;
  if (characteristic === 2) {
    if (ss.defect === 0 || ss.relativeRank + ss.defect ** 2 !== rank) {
      throw new RangeError('Expected a nonprincipal characteristic-two D Springer series');
    }
    almostCharacterSign = twistedDComparisonSign(ss.defect);
    // Almost defect 2m is at index m/2. The catalog uses A1 order
    // in relative rank one, opposite to the B1 order in the solver.
    almostCharacterRows = twistedDCharacterBasis(rank).almostSeries[ss.defect / 2];
    if (ss.relativeRank === 1) {
      almostCharacterRows = [...almostCharacterRows].reverse();
    }
  }
  return {
    almostCharacterRows,
    almostCharacterSign,
    weyl: signedCharacterData(ss.relativeRank),
    positiveRoots: ss.relativeRank ** 2,
    rowBipartitions: bipartitions(ss.relativeRank),
    rowNames: bipartitions(ss.relativeRank).map((p) => `B${ss.relativeRank}:${bipartitionName(p)}`),
  };
}

/**
 * Attach Weyl characters, Fourier bases and row labels to type D Springer data.
 * The correspondence uses signed character order internally; twisted principal
 * rows use preferred extensions. Odd-characteristic unipotent restrictions
 * retain the principal series, while characteristic two retains the supplied blocks.
 */
export function typeDFamilyData(
  rank: number,
  characteristic: number,
  springer: ClassicalSpringerData,
  twisted: boolean,
): ClassicalFamilyData {
  if (twisted) {
    const symbolData = twistedDSymbols(rank);

    return {
      rank,
      positiveRoots: rank * (rank - 1),
      springer,
      symbols: symbolData.symbols,
      // Reconstruction inverts the almost-to-actual decomposition. The first
      // nonsymmetric family appears at rank nine, so retain this orientation explicitly.
      fourier: symbolData.inverseFourier,
      series: springer.series.map((ss) => {
        if (ss.defect === 0) {
          const weyl = twistedDCharacterData(rank);

          return {
            almostCharacterRows: symbolData.almostSeries[0],
            weyl,
            positiveRoots: rank * (rank - 1),
            rowBipartitions: weyl.classParameters,
            rowNames: weyl.classParameters.map((p) => `2D${rank}:${bipartitionName(p)}`),
          };
        }

        return twistedDNonprincipalSeries(rank, characteristic, ss);
      }),
    };
  }

  const symbols = typeDSymbols(rank);

  return {
    rank,
    positiveRoots: rank * (rank - 1),
    springer,
    symbols,
    series: springer.series.map((ss) => {
      // XSP(4,0) defect d gives unipotent-symbol defect 2d, with the
      // same relative character order, including both degenerate rows.
      const almostCharacterRows = symbols.flatMap((symbol, i) => {
        if (characteristic === 2 && symbol.defect === 2 * ss.defect) {
          return [i];
        }

        if (characteristic !== 2 && ss.defect === 0 && symbol.defect === 0) {
          return [i];
        }

        return [];
      });

      if (ss.defect === 0) {
        const params = evenSignedParameters(rank).classes;

        return {
          almostCharacterRows,
          weyl: evenSignedCharacterData(rank),
          positiveRoots: rank * (rank - 1),
          rowBipartitions: params.map((p) => p.partitions),
          rowDegeneracies: params.map((p) => p.degeneracy ?? null),
          rowNames: params.map((p) => {
            let label = `D${rank}:${bipartitionName(p.partitions)}`;

            if (p.degeneracy !== undefined) {
              label += '#' + p.degeneracy;
            }

            return label;
          }),
        };
      }

      return {
        almostCharacterRows,
        weyl: signedCharacterData(ss.relativeRank),
        positiveRoots: ss.relativeRank ** 2,
        rowBipartitions: bipartitions(ss.relativeRank),
        rowNames: bipartitions(ss.relativeRank).map(
          (p) => `B${ss.relativeRank}:${bipartitionName(p)}`,
        ),
      };
    }),
  };
}
