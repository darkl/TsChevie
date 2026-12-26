import { CyclotomicNumber } from '../../../../algebra/CyclotomicNumber.js';
import { Rational, safeNumber } from '../../../../algebra/Rational.js';
import { moduloOne } from '../../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import { normalizedDomino } from '../domino/DominoIntersection.js';
import type {
  DominoSpinCycle,
  DominoSpinTrace,
  DominoSpinTwist,
} from '../domino/DominoSpinTypes.js';
import type { DominoDomain } from '../domino/DominoWeyl.js';
import { orbits } from '../elliptic/SpinCycleExpansion.js';
import type { Bipartition } from '../../../classical/characters/ClassicalSymbols.js';
import type { SpinGreenPoint } from '../elliptic/SpinGreenTypes.js';
import { spinTarget } from '../paired/PairedSpinGreen.js';
import type { PairedSpinFlag } from '../paired/PairedSpinTypes.js';
import { checkedSign, quadraticSigns } from '../signed/SignedSpinDomain.js';
import type { Sign } from '../signed/SignedSpinTypes.js';
import { spinTermCounter } from '../spin/SpinEvaluation.js';
import { spinTrace } from '../spin/SpinTrace.js';
import {
  exchangedGreen,
  halfSpinPositions,
  halfSpinTransport,
  halfSpinTuple,
  halfSpinVector,
  type HalfSpinVector,
  type PositiveRefinement,
} from './HalfSpinPositions.js';
import type { HalfSpinPoint, HalfSpinScalar } from './HalfSpinTypes.js';

const half = new Rational(1, 2);

// Use the two actual logarithms on each selected block. Reducing
// their sum mod one first would discard the value on the other coset.
function pairedWeights(domain: DominoDomain, cycle: DominoSpinCycle): Rational[] {
  const { block, degree } = cycle;
  if (block === null) {
    return [];
  }
  const orbit = domain.returns[block];
  const result: Rational[] = [];
  let phase = orbit.phase;
  for (let i = 0; i < degree; i++) {
    if (i % orbit.degree === 0) {
      phase = orbit.phase;
    }
    const y = moduloOne(phase.sub(domain.multiplier.div(2)));
    const orientation = orbit.sign ** Math.floor(i / orbit.degree);
    result.push(y.add(moduloOne(y.add(half))).mul(orientation));
    phase = moduloOne(phase.mul(domain.field.q));
  }
  return result;
}

// Pair (qE−1)b with the covering position. The blocks of b are in
// dual Frobenius order, so advance the primal coordinates backwards.
function character(
  domain: DominoDomain,
  twist: DominoSpinTwist,
  dualLift: Sign,
): (scalars: readonly HalfSpinScalar[]) => CyclotomicNumber {
  const q = domain.field.q;
  const weights = twist.cycles.map((cycle) => {
    const b = pairedWeights(domain, cycle);
    return b.map((x, i) => {
      if (i === 0) {
        return b[b.length - 1].mul(q * BigInt(cycle.sign)).sub(x);
      }
      return b[i - 1].mul(q).sub(x);
    });
  });
  return (scalars) => {
    let phase = new Rational(0);
    for (const [i, list] of weights.entries()) {
      if (list.length === 0) {
        continue;
      }
      let a = scalars[i].phase;
      phase = phase.add(list[0].mul(a));
      for (let j = list.length - 1; j > 0; j--) {
        a = a.mul(q).sub(half);
        if (j === list.length - 1) {
          a = a.mul(twist.cycles[i].sign);
        }
        a = moduloOne(a);
        phase = phase.add(list[j].mul(a));
      }
    }
    phase = moduloOne(phase);
    return CyclotomicNumber.rootOfUnity(
      safeNumber(phase.denominator),
      safeNumber(phase.numerator),
    ).mul(dualLift);
  };
}

/** The covering-centre positions of (21.2), with one q² factor at the exchanged signs. */
export function nonliftingDomino(
  domain: DominoDomain,
  twists: readonly DominoSpinTwist[],
  dualLift: Sign,
  point: HalfSpinPoint,
): DominoSpinTrace {
  const { field, coveringSign, dimension, maximumTerms } = domain;
  const vector = halfSpinVector(field.q, dimension / 2, coveringSign, point);
  if (!vector.supported || vector.determinant !== 1 || vector.dimension % 4 !== 0) {
    return spinTrace(field.q, coveringSign, []);
  }
  const count = spinTermCounter(
    maximumTerms,
    'Nonlifting scalar positions and flags exceed maximumTerms',
  );
  const local = halfSpinVacuum(field.q, coveringSign, vector, point, count);
  return normalizedDomino(domain, twists, (twist) =>
    local(twist.exceptional, character(domain, twist, dualLift), twist),
  );
}

type ScalarCharacter = (scalars: readonly HalfSpinScalar[]) => CyclotomicNumber;
type VacuumPositions = (
  cycles: Bipartition,
  theta: ScalarCharacter,
  twist?: DominoSpinTwist,
  prefix?: PositiveRefinement,
) => SpinGreenPoint[];

/** Intersect the common empty-residual Levi of Sections 21 and 31 with the covering orbit. */
export function halfSpinVacuum(
  q: bigint,
  coveringSign: Sign,
  vector: HalfSpinVector,
  point: HalfSpinPoint,
  count: () => void,
): VacuumPositions {
  const { fixed } = vector;
  let green: ReturnType<typeof spinTarget> | undefined;
  if (fixed !== undefined) {
    green = spinTarget(
      fixed,
      0,
      quadraticSigns(q ** 2n),
      {
        complete(flag: PairedSpinFlag) {
          if (point.completeMaximal === undefined) {
            throw new RangeError(
              'Supply the proper flag and maximal family over the quadratic return',
            );
          }
          return point.completeMaximal(flag);
        },
      },
      count,
    );
  }

  return (cycles, theta, twist, prefix) => {
    const points: SpinGreenPoint[] = [];
    for (const position of halfSpinPositions(
      vector,
      0,
      twist?.cycles ?? orbits(cycles),
      count,
      prefix,
    )) {
      const scalar = theta(position.scalars)
        .mul(vector.weight)
        .mul(position.refinement?.theta ?? 1);
      for (const opposite of [false, true]) {
        if (opposite && fixed === undefined) {
          continue;
        }
        const tuple = halfSpinTuple(position, cycles, opposite, twist);
        const factors = [position.free];
        if (green !== undefined) {
          const family = checkedSign(
            point.family?.(tuple),
            'Transported family on the exchanged signs',
          );
          factors.push(exchangedGreen(green(position.fixed, family)));
        }
        let transport: number = halfSpinTransport(point, tuple);
        if (opposite) {
          transport *= coveringSign;
        }
        points.push({ theta: scalar, transport: CyclotomicNumber.of(transport), factors });
      }
    }
    return points;
  };
}
