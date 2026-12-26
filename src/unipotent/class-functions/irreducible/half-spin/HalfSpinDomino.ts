import { CyclotomicNumber } from '../../../../algebra/CyclotomicNumber.js';
import { normalizedDomino } from '../domino/DominoIntersection.js';
import type { DominoSpinTrace, DominoSpinTwist } from '../domino/DominoSpinTypes.js';
import type { DominoDomain } from '../domino/DominoWeyl.js';
import { orbits } from '../elliptic/SpinCycleExpansion.js';
import type { Bipartition } from '../../../classical/characters/ClassicalSymbols.js';
import type { SpinGreenPoint } from '../elliptic/SpinGreenTypes.js';
import { spinTarget } from '../paired/PairedSpinGreen.js';
import type { PairedSpinFlag } from '../paired/PairedSpinTypes.js';
import { checkedSign } from '../signed/SignedSpinDomain.js';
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
import { freeScalarCharacter } from './HalfSpinScalar.js';
import type { HalfSpinPoint, HalfSpinScalar } from './HalfSpinTypes.js';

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
  const local = halfSpinVacuum(coveringSign, vector, point, count);
  return normalizedDomino(domain, twists, (twist) =>
    local(twist.exceptional, freeScalarCharacter(domain, twist.cycles, dualLift), twist),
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
  coveringSign: Sign,
  vector: HalfSpinVector,
  point: HalfSpinPoint,
  count: () => void,
): VacuumPositions {
  const { fixed } = vector;
  const green = vacuumReturn(fixed, point, count);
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

/** Shared maximal-flag Green function on the quadratic return. */
export function vacuumReturn(
  fixed: HalfSpinVector['fixed'],
  point: Pick<HalfSpinPoint, 'completeMaximal'>,
  count: () => void,
) {
  let green: ReturnType<typeof spinTarget> | undefined;
  if (fixed !== undefined) {
    green = spinTarget(
      fixed,
      0,
      { minus: 1, two: 1 },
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

  return green;
}
