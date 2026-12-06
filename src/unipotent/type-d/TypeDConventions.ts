// Type D ICC conventions follow MIT Chevie.jl Ucl.jl and tbl/weyld.jl/weyl2d.jl.
// (C) Jean Michel, Frank Luebeck, Goetz Pfeiffer 1994-2001.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import { freezeMatrix, type Matrix } from '../../algebra/Matrix.js';
import { cartanmat } from '../../coxeter/CartanFamilies.js';
import type {
  SpinSpringerInput,
  SpinICCLabels,
  SpinICCConventions,
} from '../classical/springer/SpinSpringerCatalog.js';
import type { SpinSpringerSeries } from '../classical/springer/SpinSpringer.js';
import type { CentralCharacterValue } from '../UnipotentFamily.js';
import type { SpinPhase } from '../classical/isogeny/SpinComponents.js';
import { evenSignedParameters } from '../classical/characters/ClassicalSymbols.js';
import { twistedDCharacterParameters } from './TwistedDCharacters.js';
import { partitionName } from '../classical/characters/PartitionNames.js';
import {
  iccRelativeFrobenius,
  signedICCCharacters,
  type ICCCharacterLabels,
} from '../classical/springer/ClassicalICC.js';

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

function createSpinDConventions(twisted: boolean): SpinICCConventions {
  return Object.freeze({
    base: (data: SpinSpringerInput, index: number): SpinICCLabels => {
      const s = data.springer.series[index];
      let characters = signedICCCharacters(s.relativeRank);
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
        characters: signedICCCharacters(s.relativeRank),
        centralCharacter: centralCharacter(rank, s.phase, true),
      });
    },
  });
}

const splitConventions = createSpinDConventions(false);
const twistedConventions = createSpinDConventions(true);

/** Canonical order-two D4 principal axes and transported SO-B2 faithful axes for a kernel-preserving half-spin involution. */
export const halfSpinTwistedConventions: SpinICCConventions = Object.freeze({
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

/** Select split or preferred order-two D character conventions for pure metadata and ICC. */
export function spinDConventions(twisted: boolean): SpinICCConventions {
  if (twisted) {
    return twistedConventions;
  }

  return splitConventions;
}
