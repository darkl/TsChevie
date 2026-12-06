// Generalized Springer conventions follow MIT Chevie.jl Ucl.jl and classical tables.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import { freezeMatrix, type Matrix } from '../../algebra/Matrix.js';
import type { RootDatum } from '../../rootdata/RootDatum.js';
import type {
  ClassicalSpringerData,
  ClassicalSpringerSeries,
} from './springer/ClassicalSpringer.js';
import type {
  UnipotentClassMetadata,
  CentralCharacterValue,
  SpringerSeries,
} from '../UnipotentFamily.js';
import { classicalClosureCovers } from './springer/ClassicalClassParameters.js';

/**
 * Attach full-lattice Levi indices and closure data without constructing Weyl character tables.
 * rootIndices supplies the canonical frame when one family spans several root components.
 */
export function classicalMetadata(
  group: RootDatum,
  characteristic: number,
  data: ClassicalSpringerData,
  relativeCartan: (series: ClassicalSpringerSeries) => Matrix,
  centralCharacter: (series: ClassicalSpringerSeries) => readonly CentralCharacterValue[],
  relativeFrobenius?: (series: ClassicalSpringerSeries) => readonly number[],
  rootIndices: readonly number[] = group.components[0].indices,
): UnipotentClassMetadata {
  return Object.freeze({
    closureCovers: classicalClosureCovers(data.classes),
    springerSeries: Object.freeze(
      data.series.map((ss, i) => {
        // A rank-one relative group is named A1 by CHEVIE, with the opposite
        // character order to the signed-bipartition order used by our kernel.
        let localSystems = ss.localSystems;

        if (ss.relativeRank === 1) {
          localSystems = Object.freeze([...ss.localSystems].reverse());
        }

        const cartan = freezeMatrix(relativeCartan(ss));
        let frobenius: Pick<SpringerSeries, 'relativeFrobenius'> = {};

        if (relativeFrobenius) {
          frobenius = { relativeFrobenius: Object.freeze(relativeFrobenius(ss)) };
        }

        // Component indices transport CHEVIE's canonical Levi into the input
        // simple-root ordering (notably reversed for rank-two C).
        const levi = Object.freeze(rootIndices.slice(0, group.semisimpleRank - ss.relativeRank));
        const central = Object.freeze(centralCharacter(ss).map((value) => Object.freeze(value)));
        let harishChandraSeries: number | null = null;

        if (characteristic === 2) {
          harishChandraSeries = i;
        } else if (i === 0) {
          harishChandraSeries = 0;
        }

        return Object.freeze({
          ...ss,
          localSystems,
          relativeCartan: cartan,
          ...frobenius,
          levi,
          centralCharacter: central,
          harishChandraSeries,
        });
      }),
    ),
  });
}
