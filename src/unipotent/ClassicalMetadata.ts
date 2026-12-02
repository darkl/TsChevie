// Generalized Springer conventions follow MIT Chevie.jl Ucl.jl and classical tables.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import { freezeMatrix, type Matrix } from '../algebra/Matrix.js';
import type { RootDatum } from '../rootdata/RootDatum.js';
import type { ClassicalSpringerData, ClassicalSpringerSeries } from './ClassicalSpringer.js';
import type { UnipotentClassMetadata, CentralCharacterValue } from './UnipotentFamily.js';
import { classicalClosureCovers } from './ClassicalClassParameters.js';

/** Attach full-lattice Levi indices and closure data without constructing Weyl character tables. */
export function classicalMetadata(
  group: RootDatum,
  characteristic: number,
  data: ClassicalSpringerData,
  relativeCartan: (series: ClassicalSpringerSeries) => Matrix,
  centralCharacter: (series: ClassicalSpringerSeries) => readonly CentralCharacterValue[],
  relativeFrobenius?: (series: ClassicalSpringerSeries) => readonly number[],
): UnipotentClassMetadata {
  return Object.freeze({
    closureCovers: classicalClosureCovers(data.classes),
    springerSeries: Object.freeze(
      data.series.map((ss, i) =>
        Object.freeze({
          ...ss,
          // A rank-one relative group is named A1 by CHEVIE, with the opposite
          // character order to the signed-bipartition order used by our kernel.
          localSystems:
            ss.relativeRank === 1 ? Object.freeze([...ss.localSystems].reverse()) : ss.localSystems,
          relativeCartan: freezeMatrix(relativeCartan(ss)),
          ...(relativeFrobenius ? { relativeFrobenius: Object.freeze(relativeFrobenius(ss)) } : {}),
          // Component indices transport CHEVIE's canonical Levi into the input
          // simple-root ordering (notably reversed for rank-two C).
          levi: Object.freeze(
            group.components[0].indices.slice(0, group.semisimpleRank - ss.relativeRank),
          ),
          centralCharacter: Object.freeze(
            centralCharacter(ss).map((value) => Object.freeze(value)),
          ),
          harishChandraSeries: characteristic === 2 ? i : i === 0 ? 0 : null,
        }),
      ),
    ),
  });
}
