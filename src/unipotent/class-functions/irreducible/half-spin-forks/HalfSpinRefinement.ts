import { oppositeSlot } from '../paired/PairedSpectrum.js';
import { CyclotomicHalfPolynomial as Polynomial } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { CyclotomicNumber } from '../../../../algebra/CyclotomicNumber.js';
import { Rational } from '../../../../algebra/Rational.js';
import { moduloOne } from '../../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import { twoRunnerData } from '../../../type-a/UnitaryPartitions.js';
import { expansion, regularComparison, regularProduct } from '../elliptic/SpinCycleExpansion.js';
import { spinLocalSum } from '../elliptic/SpinLocalGreen.js';
import { halfSpinCharacter } from '../half-spin/HalfSpinCharacter.js';
import { halfSpinVacuum } from '../half-spin/HalfSpinDomino.js';
import {
  halfSpinVector,
  type HalfSpinVector,
  type PositiveRefinement,
} from '../half-spin/HalfSpinPositions.js';
import { halfSpinStaircaseSource } from '../half-spin/HalfSpinStaircase.js';
import type {
  HalfSpinPoint,
  HalfSpinRefinement,
  HalfSpinScalar,
} from '../half-spin/HalfSpinTypes.js';
import type { Sign } from '../signed/SignedSpinTypes.js';
import { spinTermCounter } from '../spin/SpinEvaluation.js';
import { spinTrace } from '../spin/SpinTrace.js';
import type { HalfSpinForkWeight } from './HalfSpinBranching.js';
import type { HalfSpinForkTrace, HalfSpinForkTerm } from './HalfSpinForkTypes.js';
import type { ForkDatum } from './HalfSpinForkTori.js';

const half = new Rational(1, 2);

interface Frame {
  readonly data: ForkDatum;
  readonly point: HalfSpinPoint;
  readonly vector: HalfSpinVector;
  readonly count: () => void;
}

// On a selected pair the logarithms are 0 and 1/2. In the actual
// quotient the weight ((q−1)/2,...,(q−1)/2) has even sum. Pair
// before identifying the extra coset. A shift by (qE−1)e₁ changes
// this value by −1 and must also shift the residual dual lift.
function selection(
  q: bigint,
  cycles: readonly number[],
  extension: Sign,
  residualLift?: Sign,
): PositiveRefinement {
  return {
    cycles,
    at(scalars: readonly HalfSpinScalar[]): HalfSpinRefinement {
      let sum = new Rational(0);
      for (const [i, d] of cycles.entries()) {
        let a = scalars[i].phase;
        for (let j = 0; j < d; j++) {
          sum = sum.add(a);
          a = moduloOne(a.mul(q).sub(half));
        }
      }
      const exponent = sum.mul(q - 1n).toBigInt();
      let theta = extension;
      if (exponent % 2n !== 0n) {
        theta = -theta as Sign;
      }
      if (residualLift === undefined) {
        return Object.freeze({ cycles, theta });
      }
      return Object.freeze({ cycles, theta, residualLift });
    },
  };
}

type ResidualSource = (refinement: PositiveRefinement) => Polynomial;

// The positive selection and the x cycles have a single transporter.
// Expand in the lifting order of (30.4), using the actual two-block
// traces before summing over the signed quotient. At a=0 there is one
// empty x term. Both central translates are tested in halfSpinVacuum.
function residualSource(ctx: Frame, lift: Sign): ResidualSource {
  const { data, vector, point, count } = ctx;
  const { field, lambda, a, minus, limit, coveringSign } = data;
  const { core, relativeRank, quotient } = twoRunnerData(lambda);
  if (core > 0) {
    let multiplier = new Rational(0);
    if (coveringSign === -1) {
      multiplier = new Rational(1, field - 1n);
    }
    const residual = halfSpinCharacter(field, {
      dimension: 2 * a,
      dualLift: lift,
      end: 1,
      multiplier,
      blocks: [],
      exceptional: oppositeSlot(multiplier, lambda),
      maximumTerms: limit,
    });
    if (residual.kind !== 'staircase') {
      throw new Error('The matching exchange must preserve the residual staircase lift');
    }
    const source = halfSpinStaircaseSource(
      residual.lifting,
      point,
      () => residual.calibration,
      vector,
      count,
    );
    return (prefix) => source(prefix).difference;
  }
  if (vector.dimension % 4 !== 0) {
    return () => new Polynomial([]);
  }
  const local = halfSpinVacuum(field, coveringSign, vector, point, count);
  const weights = expansion(quotient, relativeRank, limit);
  const scalar = CyclotomicNumber.of(lift);
  return (prefix) => {
    let sum = new Polynomial([]);
    for (const { cycles, coefficient } of weights) {
      const points = local(cycles, () => scalar, undefined, prefix);
      const scale = coefficient.mul(regularComparison(minus, cycles, relativeRank));
      sum = sum.add(spinLocalSum(points).mul(regularProduct(minus, cycles)).scale(scale));
    }
    return sum;
  };
}

/** Compute all contributing F_π in the shared covering frame and apply the signed inverse. */
export function forkDifference(
  data: ForkDatum,
  point: HalfSpinPoint,
  extension: Sign,
  weights: () => readonly HalfSpinForkWeight[],
): HalfSpinForkTrace {
  const { field, r, a, dualLift, limit, fork, minus } = data;
  const vector = halfSpinVector(
    field,
    2 * r + a + (data.addition?.domain.dimension ?? 0) / 2,
    data.coveringSign,
    point,
    data.addition,
  );
  const terms: HalfSpinForkTerm[] = [];
  if (!vector.supported || vector.determinant !== 1) {
    return spinTrace(field, data.coveringSign, terms);
  }
  const count = spinTermCounter(
    limit,
    'Half-spin refinement positions and flags exceed maximumTerms',
  );
  const lift = (dualLift * extension) as Sign;
  const source = residualSource({ data, vector, point, count }, lift);
  for (const weight of weights()) {
    const { cycles, comparison, coefficient } = weight;
    let prefix: PositiveRefinement;
    if (a === 0) {
      prefix = selection(field, cycles, dualLift);
    } else {
      prefix = selection(field, cycles, extension, lift);
    }
    const refined = source(prefix)
      .mul(regularProduct(minus, [cycles, []]))
      .scale(comparison);
    const contribution = refined.scale(coefficient.mul(fork));
    terms.push(Object.freeze({ ...weight, refined, contribution }));
  }
  return spinTrace(field, data.coveringSign, terms);
}
