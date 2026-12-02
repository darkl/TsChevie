// Type D data follow MIT Chevie.jl Symbols.jl, Families.jl and tbl/weyld.jl.
// (C) Jean Michel, Frank Luebeck, Goetz Pfeiffer 1994-2001.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import type { RootDatum } from '../rootdata/datum.js';
import { ClassicalUnipotentFamily, bipartitionName } from './classical-family.js';
import { typeDSpringerData } from './type-d-springer.js';
import { typeDSymbols, bipartitions, evenSignedParameters } from './classical-symbols.js';
import { evenSignedCharacterData } from './even-signed.js';
import { signedCharacterData } from './signed-characters.js';
/** Rank-generic split type D data, including both degenerate constituents. */
export class TypeDUnipotentFamily extends ClassicalUnipotentFamily {
  constructor(group: RootDatum, characteristic: number) {
    super(group, characteristic, 'D', () => {
      const rank = group.semisimpleRank,
        springer = typeDSpringerData(rank);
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
    });
  }
}
