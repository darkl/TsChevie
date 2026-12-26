import type { HalfSpinAddition } from '../assembly/HalfSpinFree.js';
import { CyclotomicHalfPolynomial as Polynomial } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { Rational } from '../../../../algebra/Rational.js';
import type { Bipartition } from '../../../classical/characters/ClassicalSymbols.js';
import {
  cycleTerms,
  orbits,
  type QuadraticSpinSeriesTerm,
} from '../elliptic/SpinCycleExpansion.js';
import { triangularCorrection } from '../elliptic/SpinGreenSeries.js';
import { charge, sameChains, seed, triangularTarget } from '../elliptic/TriangularTargets.js';
import { spinWeight } from '../signed/SignedSpinDomain.js';
import type { Sign } from '../signed/SignedSpinTypes.js';
import { spinTermCounter } from '../spin/SpinEvaluation.js';
import { spinTrace } from '../spin/SpinTrace.js';
import type {
  StaircaseSpinCharacter,
  StaircaseSpinTrace,
} from '../staircase/StaircaseSpinCharacter.js';
import type { HalfSpinCalibration } from './HalfSpinCalibration.js';
import {
  exchangedGreen,
  halfSpinPositions,
  halfSpinTransport,
  halfSpinTuple,
  halfSpinVector,
  type HalfSpinVector,
  type PositiveRefinement,
} from './HalfSpinPositions.js';
import type { HalfSpinPoint } from './HalfSpinTypes.js';

/** Normalize the nonlifting sum (29.5) at the Section 25 reference on the spin image. */
export function nonliftingStaircase(
  lifting: StaircaseSpinCharacter,
  point: HalfSpinPoint,
  calibration: () => HalfSpinCalibration,
  limit: number,
  addition?: HalfSpinAddition,
): StaircaseSpinTrace {
  const { fieldSize: q, dimension, coveringSign: omega } = lifting;
  const vector = halfSpinVector(q, dimension / 2, omega, point, addition);
  const count = spinTermCounter(limit, 'Half-spin flags and scalar positions exceed maximumTerms');
  return halfSpinStaircaseSource(lifting, point, calibration, vector, count)();
}

/** Reuse the marked triangular q² column for every positive refinement in Section 31. */
export function halfSpinStaircaseSource(
  lifting: StaircaseSpinCharacter,
  point: HalfSpinPoint,
  calibration: () => HalfSpinCalibration,
  vector: HalfSpinVector,
  count: () => void,
): (prefix?: PositiveRefinement) => StaircaseSpinTrace {
  const { fieldSize: q, coveringSign: omega, core, relativeRank, coefficient } = lifting;
  const target = staircaseReturn(vector, core, omega, point, count);
  if (!target) {
    return () => spinTrace<QuadraticSpinSeriesTerm>(q, omega, []);
  }
  const { start, green } = target;
  function ratio(cycles: Bipartition, prefix?: PositiveRefinement): Polynomial {
    let result = new Polynomial([]);
    for (const position of halfSpinPositions(vector, start.size, orbits(cycles), count, prefix)) {
      const value = exchangedGreen(green(position.fixed)).mul(position.free);
      if (value.isZero) {
        continue;
      }
      let transport: Sign = 1;
      if (relativeRank > 0 || prefix !== undefined || position.paired !== undefined) {
        transport = halfSpinTransport(point, halfSpinTuple(position, cycles, false));
      }
      result = result.add(value.scale(transport * (position.refinement?.theta ?? 1)));
    }
    // At y_m every block lies on the positive space. The regular
    // factors g_(q^j) cancel, leaving just the inverse correction.
    return result.scale(triangularCorrection(core, relativeRank, cycles));
  }

  // The inversion phases agree. The absolute residual ratio is
  // 2^(t/2) / 2^(t−1), independent of q and of the returning cycles.
  // An empty refinement needs no multiplicity test on the residual group.
  let factor: Rational | undefined;
  function normalized(cycles: Bipartition, prefix?: PositiveRefinement): Polynomial {
    const local = ratio(cycles, prefix);
    if (local.isZero) {
      return local;
    }
    if (factor === undefined) {
      const { sign, chains } = calibration();
      factor = new Rational(sign, 2n ** BigInt(chains / 2 - 1));
    }
    return local.scale(factor);
  }

  const mark = spinWeight(vector.weight, lifting.reference.lift, omega);
  return (prefix) =>
    spinTrace(
      q,
      omega,
      cycleTerms(lifting.weights, coefficient, mark, (cycles) => normalized(cycles, prefix)),
    );
}

/** Shared support and transported triangular Green function at q².
 * Both quadratic signs are positive on the quadratic extension. */
export function staircaseReturn(
  vector: Pick<HalfSpinVector, 'fixed' | 'dimension' | 'supported' | 'determinant'>,
  core: number,
  omega: Sign,
  point: Pick<HalfSpinPoint, 'complete'>,
  count: () => void,
) {
  const { fixed } = vector;
  const start = seed(core, 1, -omega as Sign);
  const extra = vector.dimension - start.size;

  if (
    !vector.supported ||
    fixed === undefined ||
    vector.determinant !== 1 ||
    extra < 0 ||
    extra % 4 !== 0 ||
    charge(fixed) !== charge(start.space)
  ) {
    return undefined;
  }
  if (extra === 0 && (!sameChains(fixed, start.space) || fixed.signs[0] !== -omega)) {
    return undefined;
  }

  const green = triangularTarget(
    { minus: 1, two: 1 },
    fixed,
    0,
    start,
    point.complete?.bind(point),
    count,
  );

  return { start, green };
}
