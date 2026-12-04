// Type D ICC conventions follow MIT Chevie.jl Ucl.jl and tbl/weyld.jl/weyl2d.jl.
// (C) Jean Michel, Frank Luebeck, Goetz Pfeiffer 1994-2001.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import { freezeMatrix, type Matrix } from '../algebra/Matrix.js';
import { cartanmat } from '../coxeter/CartanFamilies.js';
import type { RootDatum } from '../rootdata/RootDatum.js';
import type { FiniteField } from './FiniteField.js';
import type { ICCSeriesData } from './ICCTypes.js';
import type { SpinValueFamily } from './SpinValues.js';
import type { ClassicalFamilyData } from './ClassicalFamily.js';
import type { SpinSpringerSeries } from './SpinSpringer.js';
import type { CentralCharacterValue } from './UnipotentFamily.js';
import type { SpinPhase } from './SpinComponents.js';
import { evenSignedParameters } from './ClassicalSymbols.js';
import { twistedDCharacterParameters } from './TwistedDCharacters.js';
import { partitionName } from './PartitionNames.js';
import {
  iccRelativeFrobenius,
  signedICCNames,
  signedICCOrder,
  type ICCCharacterLabels,
} from './ClassicalICC.js';
import { spinICCSeries, type SpinICCLabels, type SpinICCConventions } from './SpinICC.js';

/** Source split-D Weyl-character order, retaining both periodic + and - constituents. */
export function splitDICCCharacters(rank: number): ICCCharacterLabels {
  const parameters = evenSignedParameters(rank).characters;
  const names = parameters.map((p) => {
    if (p.degeneracy !== undefined) {
      let sign = '+';

      if (p.degeneracy === 1) {
        sign = '-';
      }

      return partitionName(p.partitions[0]) + sign;
    }

    return `${partitionName(p.partitions[0])}.${partitionName(p.partitions[1])}`;
  });

  return Object.freeze({
    order: Object.freeze(parameters.map((_, i) => i)),
    names: Object.freeze(names),
  });
}

/**
 * Order-two D labels in preferred-extension order, parallel to the twisted kernel.
 * The smallest unpaired beta entry lies in the second symbol row. Periodic
 * split-D constituents are exchanged by the graph and do not occur on this coset.
 */
export function twistedDICCCharacters(rank: number): ICCCharacterLabels {
  const parameters = twistedDCharacterParameters(rank);

  return Object.freeze({
    order: Object.freeze(parameters.map((_, i) => i)),
    names: Object.freeze(parameters.map((p) => `${partitionName(p[0])}.${partitionName(p[1])}`)),
  });
}

const phases: ReadonlyMap<SpinPhase, CentralCharacterValue> = new Map<
  SpinPhase,
  CentralCharacterValue
>([
  ['1', Object.freeze({ order: 1, exponent: 0 })],
  ['-1', Object.freeze({ order: 2, exponent: 1 })],
  ['i', Object.freeze({ order: 4, exponent: 1 })],
  ['-i', Object.freeze({ order: 4, exponent: 3 })],
]);

function centralCharacter(
  rank: number,
  phase: SpinPhase,
  faithful: boolean,
): readonly CentralCharacterValue[] {
  const values = [phases.get(phase)!];

  if (rank % 2 === 0) {
    let kernel = phases.get('1')!;

    if (faithful) {
      kernel = phases.get('-1')!;
    }

    values.push(kernel);
  }

  return Object.freeze(values);
}

function relativeCartan(type: 'B' | 'C' | 'D', rank: number): Matrix {
  if (rank === 0) {
    return Object.freeze([]);
  }

  return freezeMatrix(cartanmat(type, rank));
}

function spinDConventions(twisted: boolean): SpinICCConventions {
  return Object.freeze({
    base: (data: ClassicalFamilyData, index: number): SpinICCLabels => {
      const s = data.springer.series[index];
      let characters: ICCCharacterLabels = Object.freeze({
        order: signedICCOrder(s.relativeRank),
        names: signedICCNames(s.relativeRank),
      });
      let type: 'B' | 'D' = 'B';
      let phase: SpinPhase = '1';
      let relativeFrobenius: readonly number[] | undefined;

      if (s.defect === 0) {
        characters = splitDICCCharacters(data.rank);
        type = 'D';

        if (twisted) {
          characters = twistedDICCCharacters(data.rank);
          relativeFrobenius = Object.freeze(
            Array.from({ length: data.rank }, (_, i) => (i < 2 ? 1 - i : i)),
          );
        }
      }

      if ((data.rank - s.relativeRank) % 4 !== 0) {
        phase = '-1';
      }

      return Object.freeze({
        relativeCartan: relativeCartan(type, s.relativeRank),
        ...iccRelativeFrobenius(relativeFrobenius),
        characters,
        centralCharacter: centralCharacter(data.rank, phase, false),
      });
    },
    faithful: (rank: number, s: SpinSpringerSeries): SpinICCLabels => {
      // A paired-A1 Levi retains relative C roots. A cuspidal component
      // containing both fork nodes gives the B orientation of relative_coset.
      let type: 'B' | 'C' = 'C';

      if (s.levi.includes(0) && s.levi.includes(1)) {
        type = 'B';
      }

      return Object.freeze({
        relativeCartan: relativeCartan(type, s.relativeRank),
        characters: Object.freeze({
          order: signedICCOrder(s.relativeRank),
          names: signedICCNames(s.relativeRank),
        }),
        centralCharacter: centralCharacter(rank, s.phase, true),
      });
    },
  });
}

const splitConventions = spinDConventions(false);
const twistedConventions = spinDConventions(true);

const halfSpinTwistedConventions: SpinICCConventions = Object.freeze({
  base: twistedConventions.base,
  faithful: (rank: number, series: SpinSpringerSeries): SpinICCLabels =>
    Object.freeze({
      ...twistedConventions.faithful(rank, series),
      // The paired-root isomorphism transports the canonical SO defect-two
      // series. Its relative B roots retain that frame after the Levi is
      // expressed in the caller's half-spin roots.
      relativeCartan: relativeCartan('B', series.relativeRank),
    }),
});

/**
 * ICC for a validated kernel-preserving D4 half-spin involution.
 * Preferred principal axes and relative Frobenius use the canonical order-two
 * D4 frame. The faithful series uses its transported SO relative B2 frame;
 * the family already expresses Levi roots and geometric local systems in the
 * caller's frame. Central characters evaluate the caller's omega,z generators.
 * The matrices share the generic Spin ICC and Green factors.
 * @throws RangeError for an invalid series or incompatible field characteristic.
 */
export function halfSpinTwistedICCSeries(
  group: RootDatum,
  family: SpinValueFamily,
  index: number,
  field?: FiniteField,
): ICCSeriesData {
  return spinICCSeries(group, family, halfSpinTwistedConventions, index, field);
}

/**
 * Spin D (split or order two) and split half-spin ICC series with actual central characters.
 * SO/PSO local systems inflate before kernel-faithful rows. Even rank records
 * (omega,z); odd rank records the C4 volume omega, with phases +/-i stable
 * at q=1 mod 4 in the split form and q=3 mod 4 for the graph twist.
 * twisted selects preferred extensions and the fork-root permutation. Matrices share the generic Spin ICC and Green caches;
 * geometric component indices stay independent of Frobenius-effective quotients.
 */
export function spinDICCSeries(
  group: RootDatum,
  family: SpinValueFamily,
  index: number,
  field?: FiniteField,
  twisted: boolean = false,
): ICCSeriesData {
  let conventions = splitConventions;

  if (twisted) {
    conventions = twistedConventions;
  }

  return spinICCSeries(group, family, conventions, index, field);
}
