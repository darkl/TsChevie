// Type D data follow MIT Chevie.jl Symbols.jl, Families.jl and tbl/weyld.jl.
// (C) Jean Michel, Frank Luebeck, Goetz Pfeiffer 1994-2001.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import { TrialityUnipotentFamily } from './TrialityProvider.js';
import { twistedDCharacterData } from './TwistedDCharacters.js';
import { twistedDSymbols } from './TwistedDSymbols.js';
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
import type { ClassicalSpringerSeries } from './ClassicalSpringer.js';
import { typeDSymbols, bipartitions, evenSignedParameters } from './ClassicalSymbols.js';
import { evenSignedCharacterData } from './EvenSignedCharacters.js';
import { signedCharacterData } from './SignedCharacters.js';

/**
 * Rank-general split and order-two D inputs for class metadata and the shared Green kernel.
 * Split principal series use even signed Weyl characters, retaining both degenerate
 * constituents and split Weyl classes. Nonprincipal series use signed relative Weyl groups;
 * twisted principal series use preferred extensions on odd signed-cycle classes.
 * Twisted unipotent values use distinct actual and almost symbol bases. In characteristic two,
 * the verified rank-four/five tables retain the nonprincipal almost characters as well.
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
    let relativeFrobenius: ((series: ClassicalSpringerSeries) => readonly number[]) | undefined;

    if (coset) {
      relativeFrobenius = (ss) =>
        Array.from({ length: ss.relativeRank }, (_, i) => (ss.defect === 0 && i < 2 ? 1 - i : i));
    }

    let unipotentRestriction: string | undefined;

    if (coset !== undefined && characteristic === 2 && rank > 5) {
      unipotentRestriction =
        'Characteristic-two twisted D unipotent values are verified in ranks 4 and 5';
    }

    let centralGenerators = 1;

    if (rank % 2 === 0) {
      centralGenerators = 2;
    }

    super(
      group,
      characteristic,
      'D',
      () => typeDSpringerData(rank, characteristic, connectedCenter, coset !== undefined),
      (springer) => {
        if (coset) {
          const symbolData = twistedDSymbols(rank);

          return {
            rank,
            positiveRoots: rank * (rank - 1),
            springer,
            symbols: symbolData.symbols,
            fourier: symbolData.fourier,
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

              let almostCharacterRows: readonly number[] = [];

              if (characteristic === 2) {
                // XSP(4,0) defect d corresponds to an almost-symbol of defect 2d.
                // twistedDSymbols orders these series by defect/4. Retaining
                // this block gives Geck's f0 / Hetz's f1,f2 at ranks four/five,
                // with the cuspidal-Levi q shift applied by the common assembly.
                almostCharacterRows = symbolData.almostSeries[ss.defect / 2];

                // The exported almost-series inventory uses CHEVIE's A1 order
                // in relative rank one. The solver uses B1 bipartition order,
                // so reverse the two indices together with that convention.
                if (ss.relativeRank === 1) {
                  almostCharacterRows = [...almostCharacterRows].reverse();
                }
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
      },
      (data) =>
        classicalMetadata(
          group,
          characteristic,
          data,
          (ss) => {
            if (ss.relativeRank === 0) {
              return [];
            } else {
              let type = 'B';

              if (ss.defect === 0) {
                type = 'D';
              }

              return cartanmat(type, ss.relativeRank);
            }
          },
          (ss) =>
            Array.from({ length: centralGenerators }, (_, i) => {
              const negative =
                characteristic !== 2 && i === 0 && (rank - ss.relativeRank) % 4 !== 0;

              if (negative) {
                return { order: 2, exponent: 1 };
              } else {
                return { order: 1, exponent: 0 };
              }
            }),
          relativeFrobenius,
        ),
      {
        allowDisconnectedClasses: specialOrthogonal,
        allowDisconnectedValues: coset !== undefined && specialOrthogonal,
        unipotentRestriction,
      },
    );
  }
}

/** Select geometric Spin/half-spin data without changing the common value-table boundary. */
export function typeDProvider(
  group: RootDatum,
  characteristic: number,
  coset?: RootDatumCoset,
): UnipotentFamily {
  if (coset) {
    if (validateTypeDTwist(group, coset) === 3) {
      return new TrialityUnipotentFamily(group, characteristic, coset);
    }
  }

  if (characteristic !== 2) {
    const form = spinIsogeny(group);

    if (form) {
      return new SpinUnipotentFamily(group, form, coset);
    }
  }

  return new TypeDUnipotentFamily(group, characteristic, coset);
}
