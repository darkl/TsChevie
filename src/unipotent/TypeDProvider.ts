// Type D data follow MIT Chevie.jl Symbols.jl, Families.jl and tbl/weyld.jl.
// (C) Jean Michel, Frank Luebeck, Goetz Pfeiffer 1994-2001.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import { SpinUnipotentFamily } from './SpinProvider.js';
import { validateTypeDTwist } from './TypeDTwist.js';
import type { UnipotentFamily } from './UnipotentFamily.js';
import { cartanmat } from '../coxeter/CartanFamilies.js';
import { classicalMetadata } from './ClassicalMetadata.js';
import type { RootDatumCoset } from '../rootdata/RootDatumCoset.js';
import { isSpecialOrthogonal, spinIsogeny } from './OrthogonalIsogeny.js';
import type { RootDatum } from '../rootdata/RootDatum.js';
import { ClassicalUnipotentFamily, bipartitionName } from './ClassicalFamily.js';
import { typeDSpringerData } from './TypeDSpringer.js';
import { typeDSymbols, bipartitions, evenSignedParameters } from './ClassicalSymbols.js';
import { evenSignedCharacterData } from './EvenSignedCharacters.js';
import { signedCharacterData } from './SignedCharacters.js';
/**
 * Rank-general D metadata: split in every characteristic, order-two twists in odd characteristic.
 * Split principal series use even signed Weyl characters, retaining both degenerate
 * constituents and split Weyl classes. Nonprincipal series use signed relative Weyl groups;
 * no separate factorization or rank-specific value tables are required.
 */
class TypeDUnipotentFamily extends ClassicalUnipotentFamily {
  /**
   * Supply even-defect Springer data, type D symbols and rational-class conventions.
   * The factory has already validated the characteristic and diagram action.
   * SO retains all even defects; connected-center data retain defects divisible by 4.
   * Twists retain stable classes and use preferred extensions in the principal series. Periodic symbols and very-even
   * classes remain distinct through explicit indices and labels, even when their rows coincide.
   */
  constructor(group: RootDatum, characteristic: number, coset?: RootDatumCoset) {
    const rank = group.semisimpleRank,
      connectedCenter = group.rootLattice.quotient.torsion.length === 0,
      specialOrthogonal = isSpecialOrthogonal(group);
    super(
      group,
      characteristic,
      'D',
      () => typeDSpringerData(rank, characteristic, connectedCenter, coset !== undefined),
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
          (ss) =>
            Array.from({ length: rank % 2 === 0 ? 2 : 1 }, (_, i) => {
              const negative =
                characteristic !== 2 && i === 0 && (rank - ss.relativeRank) % 4 !== 0;
              return { order: negative ? 2 : 1, exponent: negative ? 1 : 0 };
            }),
          coset
            ? (ss) =>
                Array.from({ length: ss.relativeRank }, (_, i) =>
                  ss.defect === 0 && i < 2 ? 1 - i : i,
                )
            : undefined,
        ),
      specialOrthogonal,
      coset ? 'Green tables currently require a split root datum' : undefined,
    );
  }
}

/** Select geometric Spin/half-spin data without changing the common value-table boundary. */
export function typeDProvider(
  group: RootDatum,
  characteristic: number,
  coset?: RootDatumCoset,
): UnipotentFamily {
  if (coset) validateTypeDTwist(group, characteristic, coset);
  const form = characteristic === 2 ? undefined : spinIsogeny(group);
  return form
    ? new SpinUnipotentFamily(group, form, coset)
    : new TypeDUnipotentFamily(group, characteristic, coset);
}
