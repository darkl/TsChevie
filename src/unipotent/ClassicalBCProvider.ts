// Jean Michel & Goetz Pfeiffer (C) 1994-2012 (upstream weylbc notice).
// B/C data follow MIT Chevie.jl. Copyright (c) 2025 Jean Michel and contributors.
import { spinIsogeny } from './OrthogonalIsogeny.js';
import { SpinUnipotentFamily } from './SpinProvider.js';
import type { UnipotentFamily } from './UnipotentFamily.js';
import { cartanmat } from '../coxeter/CartanFamilies.js';
import { classicalMetadata } from './ClassicalMetadata.js';
import type { RootDatum } from '../rootdata/RootDatum.js';
import { ClassicalUnipotentFamily, bipartitionName } from './ClassicalFamily.js';
import { classicalSpringerData } from './ClassicalSpringer.js';
import { bipartitions, classicalSymbols } from './ClassicalSymbols.js';
import { signedCharacterData } from './SignedCharacters.js';
/**
 * Rank-general split B/C metadata in every characteristic; values remain odd-characteristic.
 * B and C share signed Weyl characters and odd-defect unipotent symbols; their Jordan
 * partitions and Springer correspondences differ. Relative Weyl groups are signed groups.
 */
export class ClassicalBCUnipotentFamily extends ClassicalUnipotentFamily {
  /**
   * Supply B/C-specific Springer data and signed-cycle row labels to the common provider.
   * The component's orientation distinguishes the two rank-two Cartan conventions.
   */
  constructor(group: RootDatum, characteristic: number) {
    const rank = group.semisimpleRank,
      component = group.components[0];
    // Rank-two C is represented by the B component with reversed simple roots.
    const type = component.type === 'C' || (rank === 2 && component.indices[0] === 1) ? 'C' : 'B';
    super(
      group,
      characteristic,
      'B/C',
      () =>
        classicalSpringerData(
          type,
          rank,
          group.rootLattice.quotient.torsion.length === 0,
          characteristic,
        ),
      (springer) => {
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
      },
      (data) =>
        classicalMetadata(
          group,
          characteristic,
          data,
          (ss) => (ss.relativeRank === 0 ? [] : cartanmat('C', ss.relativeRank)),
          (ss) => [
            {
              order:
                characteristic !== 2 && type === 'C' && (rank - ss.relativeRank) % 2 !== 0 ? 2 : 1,
              exponent:
                characteristic !== 2 && type === 'C' && (rank - ss.relativeRank) % 2 !== 0 ? 1 : 0,
            },
          ],
        ),
      type === 'C',
    );
  }
}

/** Select metadata-only Spin or the complete checked B/C class provider once per datum. */
export function classicalBCProvider(group: RootDatum, characteristic: number): UnipotentFamily {
  const form = characteristic === 2 ? undefined : spinIsogeny(group);
  return form
    ? new SpinUnipotentFamily(group, form)
    : new ClassicalBCUnipotentFamily(group, characteristic);
}
