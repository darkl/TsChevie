import { halfSpinAddition } from '../assembly/HalfSpinFree.js';
import { twoRunnerData } from '../../../type-a/UnitaryPartitions.js';
import { dominoRows } from '../domino/DominoSpinCharacter.js';
import { fixedWeylDomain } from '../domino/DominoWeyl.js';
import type { DominoSpinTrace } from '../domino/DominoSpinTypes.js';
import { pairedSpectrum } from '../paired/PairedSpectrum.js';
import { checkedSign } from '../signed/SignedSpinDomain.js';
import { spinFibre, type FaithfulSpinCharacter } from '../spin/FaithfulSpinCharacter.js';
import { halfSpinPairTest } from '../spin/SpinPairCentralizer.js';
import {
  staircaseSpinCharacter,
  type StaircaseSpinTrace,
} from '../staircase/StaircaseSpinCharacter.js';
import { calibrate, type HalfSpinCalibration } from './HalfSpinCalibration.js';
import { nonliftingDomino } from './HalfSpinDomino.js';
import { halfSpinFrame, halfSpinPair } from './HalfSpinSeries.js';
import { nonliftingStaircase } from './HalfSpinStaircase.js';
import type { HalfSpinCharacter, HalfSpinParameter, HalfSpinPoint } from './HalfSpinTypes.js';

/**
 * Evaluate the half-spin series of Sections 21 and 29 on both rational cosets.
 * Choose the actual dual lift in X_η. For a pair use lifting on the Spin image
 * and nonlifting for F(ŝ)=v ŝ. The latter uses one return over q² at ±1.
 * For matching orthogonal forks, use `halfSpinForkCharacter` with the common partition.
 * @throws RangeError for a nonrational lift, incompatible spectrum or unsupported mixture.
 * @example
 * const row = halfSpinCharacter(3, {
 *   dimension: 12, end: 1, dualLift: 1, multiplier: new Rational(1, 2),
 *   exceptional: { phase: new Rational(1, 2), partition: [3, 2, 1] }, blocks: [],
 * });
 * row.ordinary.constituentCount; // 2
 */
export function halfSpinCharacter(
  fieldSize: number | bigint,
  parameter: HalfSpinParameter,
): HalfSpinCharacter {
  if (parameter.dimension < 8 || parameter.dimension % 4 !== 0) {
    throw new RangeError('Half-spin requires even rank at least four');
  }

  const quotient = parameter.quotient ?? 0;
  const dualLift = checkedSign(parameter.dualLift, 'Half-spin dual lift');
  const input = { ...parameter, form: 'split' as const };
  const { exceptional, blocks } = input;
  const spectrum = pairedSpectrum(fieldSize, input, exceptional);
  const { dimension, field, coveringSign, maximumTerms, partitions } = spectrum;
  const { frame, logarithm } = halfSpinFrame(
    field.q,
    spectrum.logarithm,
    quotient,
    dualLift,
    coveringSign,
  );
  const paired = halfSpinPairTest(frame, partitions);

  let ordinary: FaithfulSpinCharacter | undefined;
  function sum(): FaithfulSpinCharacter {
    return (ordinary ??= spinFibre(frame, { logarithm, partitions }));
  }

  const common = { rank: dimension / 2, fieldSize: field.q, coveringSign, quotient, logarithm };
  if (!paired) {
    return Object.freeze({
      ...common,
      kind: 'individual' as const,
      get ordinary(): FaithfulSpinCharacter {
        return sum();
      },
    });
  }

  const { core, quotient: pair, relativeRank } = twoRunnerData(exceptional?.partition ?? []);
  if (core === 0) {
    const domain = fixedWeylDomain(
      spectrum,
      { quotient: pair, pairs: relativeRank, core },
      parameter.additiveScaleProduct,
    );
    const lifting = dominoRows(domain);
    function nonlifting(point: HalfSpinPoint): DominoSpinTrace {
      return nonliftingDomino(domain, lifting.twists, dualLift, point);
    }

    return Object.freeze({
      ...common,
      kind: 'domino' as const,
      lifting,
      ...halfSpinPair(sum, nonlifting),
      get ordinary(): FaithfulSpinCharacter {
        return sum();
      },
    });
  }

  if (exceptional === undefined) {
    throw new Error('The nonempty core requires an order-four slot');
  }
  const addition = halfSpinAddition(field.q, input.multiplier, blocks, maximumTerms);
  const residualIndex = ((quotient + (addition?.domain.dimension ?? 0) / 4) % 2) as 0 | 1;

  const lifting = staircaseSpinCharacter(field.q, { ...input, exceptional });
  let test: HalfSpinCalibration | undefined;
  function calibration(): HalfSpinCalibration {
    // Inverting the second coordinate of each removed pair changes
    // the volume by z^m. After removing the block scalars the rank
    // has dropped by 2m, so η and the first-coordinate lift persist.
    return (test ??= calibrate(
      { field: field.q, omega: coveringSign, core, eta: residualIndex },
      dualLift,
    ));
  }
  function nonlifting(point: HalfSpinPoint): StaircaseSpinTrace {
    return nonliftingStaircase(lifting, point, calibration, maximumTerms, addition);
  }

  return Object.freeze({
    ...common,
    kind: 'staircase' as const,
    lifting,
    ...halfSpinPair(sum, nonlifting),
    get ordinary(): FaithfulSpinCharacter {
      return sum();
    },
    get calibration(): HalfSpinCalibration {
      return calibration();
    },
  });
}
