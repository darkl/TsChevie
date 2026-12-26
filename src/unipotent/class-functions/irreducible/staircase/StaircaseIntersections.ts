import { CyclotomicHalfPolynomial as Polynomial } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import type { Bipartition } from '../../../classical/characters/ClassicalSymbols.js';
import { type PairedWord, pairedWords } from '../paired/PairedWords.js';
import { triangularCorrection, type LocalTwist } from '../elliptic/SpinGreenSeries.js';
import { matchesReference, seed, triangularTargets } from '../elliptic/TriangularTargets.js';
import { targetProduct } from '../paired/PairedSpinGreen.js';
import { checkedSign } from '../signed/SignedSpinDomain.js';
import type { Sign } from '../signed/SignedSpinTypes.js';
import { spinTermCounter, type SpinLiftShape, type SpinLift } from '../spin/SpinEvaluation.js';
import type { StaircaseOrder } from './StaircaseOrder.js';
import type { StaircaseSpinPoint, StaircaseSpinTuple } from './StaircaseSpinCharacter.js';

const one = new Polynomial([1]);
const zero = new Polynomial([]);

type Frame = Omit<StaircaseOrder, 'domain'> & {
  readonly domain: {
    readonly maximumTerms: number;
    readonly coveringSign: Sign;
    readonly blocks: readonly { readonly degree: number }[];
  };
};
interface Pattern {
  readonly primitive: Sign;
  readonly diagonal: Sign;
  readonly targets: readonly LocalTwist[];
}

// In B a simultaneous rescaling fixes the square-determinant convention.
// In D there are two terminal classes. The frame at the second one is
// transported by the cocycle h, independently of the sign of the lift.
function patterns(
  order: Frame,
  point: Pick<StaircaseSpinPoint, 'complete'>,
  vector: SpinLiftShape,
  sigma: Sign,
  count: () => void,
): Pattern[] {
  const { first, second, volumeSign, domain } = order;
  let signs: readonly Sign[] = [sigma];
  if (volumeSign !== undefined) {
    signs = [1, -1];
  }
  const result: Pattern[] = [];
  for (const primitive of signs) {
    function at(index: number, side: Sign) {
      if (side === 1) {
        return seed(index, side, primitive);
      }
      return seed(index, side, (domain.coveringSign * primitive) as Sign);
    }
    const initial = at(first.index, first.space.eigenvalue);
    const other = at(second.index, second.space.eigenvalue);
    const complete = point.complete?.bind(point);
    const local = triangularTargets(vector, initial, other, complete, count);
    if (local !== undefined) {
      let diagonal: Sign = 1;
      if (primitive === -1 && volumeSign !== undefined) {
        diagonal = volumeSign;
      }
      result.push({ primitive, diagonal, targets: local.targets });
    }
  }
  return result;
}

export interface StaircaseMarks<P> extends Pick<StaircaseSpinPoint, 'complete' | 'transport'> {
  transportTuple?(tuple: StaircaseSpinTuple<P>): Sign;
}

function transportedSign<P>(point: StaircaseMarks<P>, tuple: StaircaseSpinTuple<P>): Sign {
  if (point.transportTuple !== undefined) {
    return checkedSign(point.transportTuple(Object.freeze(tuple)), 'Tuple transport');
  }
  if (point.transport === undefined) {
    throw new RangeError('Supply the transport sign of each surviving staircase tuple');
  }
  return checkedSign(point.transport, 'Staircase transport');
}

interface Contribution {
  readonly value: Polynomial;
  readonly phaseIndex: number | undefined;
}

/** Keep distinct determinant characters separate through the marked ratio (25.3). */
export function staircaseContributions<P>(
  order: Frame,
  vector: SpinLiftShape,
  point: StaircaseMarks<P>,
  assign: (
    positive: number,
    negative: number,
    cycles: Bipartition,
    count: () => void,
  ) => Iterable<PairedWord<P>, void, undefined>,
): ((cycles: Bipartition) => Iterable<Contribution, void, undefined>) | undefined {
  const { domain, first, second, reference, volumeSign, relativeRank } = order;
  const { primary } = vector;
  const { blocks, maximumTerms } = domain;
  const plus = primary.find((block) => 'eigenvalue' in block && block.eigenvalue === 1);
  if (plus === undefined || !('eigenvalue' in plus) || plus.signs.length === 0) {
    return;
  }
  const sigma = plus.signs[0];
  if (blocks.length === 0 && matchesReference(primary, reference)) {
    if (volumeSign !== undefined && sigma === -1) {
      return () => [{ value: one.scale(volumeSign), phaseIndex: undefined }];
    }
    return () => [{ value: one, phaseIndex: undefined }];
  }
  const count = spinTermCounter(
    maximumTerms,
    'Staircase flags and Levi assignments exceed maximumTerms',
  );
  const local = patterns(order, point, vector, sigma, count);
  if (local.length === 0) {
    return;
  }
  let positive = first.size,
    negative = second.size;
  if (first.space.eigenvalue === -1) {
    positive = second.size;
    negative = first.size;
  }
  return function* (cycles) {
    const correction = triangularCorrection(first.index, relativeRank, cycles);
    for (const { primaries, sourceCycles, coefficient, returns, phaseIndex } of assign(
      positive,
      negative,
      cycles,
      count,
    )) {
      for (const { targets, primitive, diagonal } of local) {
        const product = targetProduct(targets, returns, undefined);
        if (product.isZero) {
          continue;
        }
        const sign = transportedSign(point, { cycles, primaries, sourceCycles, primitive });
        yield { value: coefficient.mul(product).scale(sign * diagonal * correction), phaseIndex };
      }
    }
  };
}

/** Evaluate the marked ratio (25.3) with the additional Levi factors of (24.12). */
export function staircaseRatios(
  order: StaircaseOrder,
  vector: SpinLift,
  point: StaircaseSpinPoint,
): ((cycles: Bipartition) => Polynomial) | undefined {
  const contributions = staircaseContributions(
    order,
    vector,
    point,
    (positive, negative, cycles, count) =>
      pairedWords(order.domain, vector, positive, negative, cycles, count, point.cut?.bind(point)),
  );
  if (contributions === undefined) {
    return;
  }
  return (cycles) => {
    let total = zero;
    for (const { value } of contributions(cycles)) {
      total = total.add(value);
    }
    return total;
  };
}
