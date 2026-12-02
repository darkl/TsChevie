// Jean Michel & Goetz Pfeiffer (C) 1994-2012 (upstream weylbc notice).
// B/C data follow MIT Chevie.jl. Copyright (c) 2025 Jean Michel and contributors.
import type { RootDatum } from '../rootdata/datum.js';
import { ClassicalUnipotentFamily, bipartitionName } from './classical-family.js';
import { classicalSpringerData } from './classical-springer.js';
import { bipartitions, classicalSymbols } from './classical-symbols.js';
import { signedCharacterData } from './signed-characters.js';
/** Rank-generic split B/C data for the shared classical Green assembly. */
export class ClassicalBCUnipotentFamily extends ClassicalUnipotentFamily {
  constructor(group: RootDatum, characteristic: number) {
    super(group, characteristic, 'B/C', () => {
      const rank = group.semisimpleRank,
        component = group.components[0];
      // Rank-two C is represented by the B component with reversed simple roots.
      const type = component.type === 'C' || (rank === 2 && component.indices[0] === 1) ? 'C' : 'B';
      const springer = classicalSpringerData(type, rank);
      return {
        rank,
        positiveRoots: rank * rank,
        springer,
        symbols: classicalSymbols(rank),
        series: springer.series.map((ss) => ({
          weyl: signedCharacterData(ss.relativeRank),
          positiveRoots: ss.relativeRank ** 2,
          rowBipartitions: bipartitions(ss.relativeRank),
          rowNames: bipartitions(ss.relativeRank).map(
            (pair) => `${type}${ss.relativeRank}:${bipartitionName(pair)}`,
          ),
        })),
      };
    });
  }
}
