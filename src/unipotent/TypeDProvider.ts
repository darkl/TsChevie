// Type D data follow MIT Chevie.jl Symbols.jl, Families.jl and tbl/weyld.jl.
// (C) Jean Michel, Frank Luebeck, Goetz Pfeiffer 1994-2001.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import { cartanmat } from '../coxeter/CartanFamilies.js';
import { classicalMetadata } from './ClassicalMetadata.js';
import type { RootDatum } from '../rootdata/RootDatum.js';
import { ClassicalUnipotentFamily, bipartitionName } from './ClassicalFamily.js';
import { typeDSpringerData } from './TypeDSpringer.js';
import { typeDSymbols, bipartitions, evenSignedParameters } from './ClassicalSymbols.js';
import { evenSignedCharacterData } from './EvenSignedCharacters.js';
import { signedCharacterData } from './SignedCharacters.js';
/**
 * Rank-general split D metadata in every characteristic; values remain odd-characteristic.
 * The principal series uses even signed Weyl characters, retaining both degenerate
 * constituents and split Weyl classes. Nonprincipal series use signed relative Weyl groups;
 * no separate factorization or rank-specific value tables are required.
 */
export class TypeDUnipotentFamily extends ClassicalUnipotentFamily {
  /**
   * Supply even-defect Springer data, type D symbols and rational-class conventions.
   * Connected-center data retain defects divisible by 4. Periodic symbols and very-even
   * classes remain distinct through explicit indices and labels, even when their rows coincide.
   */
  constructor(group: RootDatum, characteristic: number) {
    const rank = group.semisimpleRank;
    super(
      group,
      characteristic,
      'D',
      () => typeDSpringerData(rank, characteristic),
      (springer) => {
        return {
          rank,
          positiveRoots: rank * (rank - 1),
          springer,
          symbols: typeDSymbols(rank),
          series: springer.series.map((ss) => {
            if (ss.defect === 0) {
              const params = evenSignedParameters(rank).classes;
              return {
                weyl: evenSignedCharacterData(rank),
                positiveRoots: rank * (rank - 1),
                rowBipartitions: params.map((p) => p.partitions),
                rowDegeneracies: params.map((p) => p.degeneracy ?? null),
                rowNames: params.map(
                  (p) =>
                    `D${rank}:${bipartitionName(p.partitions)}${p.degeneracy === undefined ? '' : '#' + p.degeneracy}`,
                ),
              };
            }
            return {
              weyl: signedCharacterData(ss.relativeRank),
              positiveRoots: ss.relativeRank ** 2,
              rowBipartitions: bipartitions(ss.relativeRank),
              rowNames: bipartitions(ss.relativeRank).map(
                (p) => `B${ss.relativeRank}:${bipartitionName(p)}`,
              ),
            };
          }),
        };
      },
      (data) =>
        classicalMetadata(
          group,
          characteristic,
          data,
          (ss) =>
            ss.relativeRank === 0 ? [] : cartanmat(ss.defect === 0 ? 'D' : 'B', ss.relativeRank),
          () => Array.from({ length: rank % 2 === 0 ? 2 : 1 }, () => ({ order: 1, exponent: 0 })),
        ),
    );
  }
}
