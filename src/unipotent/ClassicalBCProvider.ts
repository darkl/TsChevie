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
 * Rank-general split B/C metadata and values with characteristic-specific Springer inputs.
 * B and C share signed Weyl characters and odd-defect unipotent symbols; their Jordan
 * partitions and Springer correspondences differ. Relative Weyl groups are signed groups.
 */
export class ClassicalBCUnipotentFamily extends ClassicalUnipotentFamily {
  /**
   * Supply B/C-specific Springer data and signed-cycle row labels to the common provider.
   * The component's orientation distinguishes the two rank-two Cartan conventions.
   * cartanType selects C1 explicitly when adapting an accidental type-A1 datum.
   */
  constructor(group: RootDatum, characteristic: number, cartanType?: 'B' | 'C') {
    const rank = group.semisimpleRank,
      component = group.components[0];
    // Rank-two C is represented by the B component with reversed simple roots.
    let type: 'B' | 'C' = cartanType ?? 'B';

    if (
      cartanType === undefined &&
      (component.type === 'C' || (rank === 2 && component.indices[0] === 1))
    ) {
      type = 'C';
    }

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
      },
      (data) =>
        classicalMetadata(
          group,
          characteristic,
          data,
          (ss) => (ss.relativeRank === 0 ? [] : cartanmat('C', ss.relativeRank)),
          (ss) => {
            if (characteristic !== 2 && type === 'C' && (rank - ss.relativeRank) % 2 !== 0) {
              return [{ order: 2, exponent: 1 }];
            } else {
              return [{ order: 1, exponent: 0 }];
            }
          },
        ),
      { allowDisconnectedClasses: type === 'C', allowDisconnectedValues: type === 'C' },
    );
  }
}

/** Select metadata-only Spin or the complete checked B/C class provider once per datum. */
export function classicalBCProvider(group: RootDatum, characteristic: number): UnipotentFamily {
  if (characteristic !== 2) {
    const form = spinIsogeny(group);

    if (form) {
      return new SpinUnipotentFamily(group, form);
    }
  }

  return new ClassicalBCUnipotentFamily(group, characteristic);
}
