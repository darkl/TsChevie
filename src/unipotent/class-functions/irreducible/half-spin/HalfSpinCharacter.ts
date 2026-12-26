import type { CyclotomicHalfPolynomial as Polynomial } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { RootDatum } from '../../../../rootdata/RootDatum.js';
import { rootdatum } from '../../../../rootdata/RootDatumConstructors.js';
import { twoRunnerData } from '../../../type-a/UnitaryPartitions.js';
import { dominoRows } from '../domino/DominoSpinCharacter.js';
import { fixedWeylDomain } from '../domino/DominoWeyl.js';
import type { DominoSpinTrace } from '../domino/DominoSpinTypes.js';
import { pairedSpectrum } from '../paired/PairedSpectrum.js';
import { checkedSign } from '../signed/SignedSpinDomain.js';
import { spinFibre, type FaithfulSpinCharacter } from '../spin/FaithfulSpinCharacter.js';
import { spinFrame } from '../spin/SpinFrame.js';
import { halfSpinPairTest } from '../spin/SpinPairCentralizer.js';
import type { SpinTrace } from '../spin/SpinTrace.js';
import {
  staircaseSpinCharacter,
  type StaircaseSpinTrace,
} from '../staircase/StaircaseSpinCharacter.js';
import { calibrate, type HalfSpinCalibration } from './HalfSpinCalibration.js';
import { nonliftingDomino } from './HalfSpinDomino.js';
import { nonliftingStaircase } from './HalfSpinStaircase.js';
import type {
  HalfSpinCharacter,
  HalfSpinColumn,
  HalfSpinParameter,
  HalfSpinPoint,
} from './HalfSpinTypes.js';

/** Realize the chosen quotient lattice by its actual pinned root datum. */
export function quotientDatum(dimension: number, eta: 0 | 1): RootDatum {
  const group = rootdatum('halfspin', dimension);
  if (eta === 0) {
    return group;
  }
  if (eta !== 1) {
    throw new RangeError('Choose weight lattice index zero or one');
  }
  const fork = (a: readonly (readonly number[])[]) => [a[1], a[0], ...a.slice(2)];
  return new RootDatum(fork(group.simpleroots), fork(group.simplecoroots));
}

/** Reconstruct an ordered pair from the ordinary column on the same quotient class. */
export function halfSpinValues<T>(
  sum: FaithfulSpinCharacter,
  trace: SpinTrace<T>,
  column: HalfSpinColumn,
): readonly [Polynomial, Polynomial] {
  if ('semisimple' in column) {
    return trace.constituents(
      sum.connectedValue(column.semisimple, column.selected, column.unipotent, column.options),
    );
  }
  return trace.constituents(sum.mixedValue(column.mixed, column.selected, column.options));
}

/**
 * Evaluate the half-spin series of Sections 21 and 29 on both rational cosets.
 * Choose the actual dual lift in X_η. For a pair use lifting on the Spin image
 * and nonlifting for F(ŝ)=v ŝ. The latter uses one return over q² at ±1.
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
  const logarithm = [...spectrum.logarithm];
  if (dualLift === -1) {
    logarithm[0] = logarithm[0].add(1);
  }
  Object.freeze(logarithm);
  const frame = spinFrame(quotientDatum(dimension, quotient), field.q, logarithm, coveringSign);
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
      nonlifting,
      get ordinary(): FaithfulSpinCharacter {
        return sum();
      },
      values(point: HalfSpinPoint, column: HalfSpinColumn): readonly [Polynomial, Polynomial] {
        return halfSpinValues(sum(), nonlifting(point), column);
      },
    });
  }

  if (blocks.length !== 0 || exceptional === undefined) {
    throw new RangeError('Section 29 uses a pure self-opposite slot for a nonempty staircase');
  }

  const lifting = staircaseSpinCharacter(field.q, { ...input, exceptional });
  let test: HalfSpinCalibration | undefined;
  function calibration(): HalfSpinCalibration {
    // Inverting the second coordinate of each removed pair changes
    // the volume by z^m. After removing the block scalars the rank
    // has dropped by 2m, so η and the first-coordinate lift persist.
    return (test ??= calibrate(
      { field: field.q, omega: coveringSign, core, eta: quotient },
      dualLift,
    ));
  }
  function nonlifting(point: HalfSpinPoint): StaircaseSpinTrace {
    return nonliftingStaircase(lifting, point, calibration, maximumTerms);
  }
  return Object.freeze({
    ...common,
    kind: 'staircase' as const,
    lifting,
    nonlifting,
    get ordinary(): FaithfulSpinCharacter {
      return sum();
    },
    get calibration(): HalfSpinCalibration {
      return calibration();
    },
    values(point: HalfSpinPoint, column: HalfSpinColumn): readonly [Polynomial, Polynomial] {
      return halfSpinValues(sum(), nonlifting(point), column);
    },
  });
}
