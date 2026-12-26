import type { CyclotomicHalfPolynomial as Polynomial } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import type { EvenOrthogonalConnectedLabels } from '../../catalogs/orthogonal/EvenOrthogonalJordanTypes.js';
import { graphPullback, resolveGraph } from '../graph/GraphSpinCharacter.js';
import type { GraphSpinValues } from '../graph/GraphSpinTypes.js';
import { freeVolume } from '../paired/PairedDomain.js';
import type { Sign } from '../signed/SignedSpinTypes.js';
import { checkedSign } from '../signed/SignedSpinDomain.js';
import { spinLift, type SpinLift } from '../spin/SpinEvaluation.js';
import { mixedCalibration } from './MixedSpinCalibration.js';
import { mixedDifference } from './MixedSpinLocal.js';
import { central, mixedOrder } from './MixedSpinOrder.js';
import { mixedOrdinary } from './MixedSpinOrdinary.js';
import type {
  MixedSpinCharacter,
  MixedSpinGraphTrace,
  MixedSpinParameter,
  MixedSpinPoint,
  MixedSpinTrace,
  MixedSpinWord,
} from './MixedSpinTypes.js';
import { mixedExpansion, mixedIndices } from './MixedSpinWeights.js';

type Pair = readonly [Polynomial, Polynomial];

/**
 * Evaluate spinor pairs with c²=μ, optional x²=−μ and arbitrary matched four-sets.
 * Odd-defect symbols select B with either covering character. Even-defect
 * symbols select D with square multiplier and the Witt form determined by λ.
 * Each primary assignment uses one joint Green calculation for both colours.
 * @param fieldSize Odd prime power.
 * @param parameter Common symbol, optional order-four slot, multiplier and optional exchanged returns.
 * @example
 * const row = mixedSpinCharacter(3, {
 *   symbol: [[1], []], multiplier: new Rational(1, 2),
 *   exceptional: {phase: new Rational(1, 2), partition: [1]},
 * });
 * const point = {primary: [{eigenvalue: 1, partition: [7], signs: [1]}], spinor: 1, lift: 1} as const;
 * row.even(point).difference.evaluate(3).toBigInt(); // -3n
 */
export function mixedSpinCharacter(
  fieldSize: number | bigint,
  parameter: MixedSpinParameter,
): MixedSpinCharacter {
  const order = mixedOrder(fieldSize, parameter);
  const {
    symbol,
    domain: {
      field: { q },
      dimension,
      coveringSign,
      maximumTerms,
    },
  } = order;
  const { rank } = symbol;
  const words = mixedExpansion(order);
  const calibrate = mixedCalibration(order);
  let ordinary: ReturnType<typeof mixedOrdinary> | undefined;
  let cache: readonly MixedSpinWord[] | undefined;
  function vector(point: MixedSpinPoint): SpinLift {
    checkedSign(point.spinor, 'Spinor mark');
    return spinLift(point, q, dimension);
  }
  function evaluate(v: SpinLift, point: MixedSpinPoint): MixedSpinTrace {
    return mixedDifference(order, words, point, v, calibrate);
  }
  function sums(v: SpinLift, column: EvenOrthogonalConnectedLabels): Polynomial[] {
    ordinary ??= mixedOrdinary(order);
    return ordinary(v, column);
  }
  const common = {
    fieldSize: q,
    dimension,
    rank,
    symbol,
    core: order.core,
    quotient: order.quotient,
    get weights(): readonly MixedSpinWord[] {
      if (cache !== undefined) {
        return cache;
      }
      const all: MixedSpinWord[] = [];
      for (const d of mixedIndices(order)) {
        for (const word of words(d)) {
          if (all.length >= maximumTerms) {
            throw new RangeError('Mixed signed expansion exceeds maximumTerms');
          }
          all.push(word);
        }
      }
      cache = Object.freeze(all);
      return cache;
    },
    even(point: MixedSpinPoint): MixedSpinTrace {
      return evaluate(vector(point), point);
    },
  };
  if (order.odd) {
    return Object.freeze(
      Object.assign(common, {
        kind: 'spinor' as const,
        coveringSign,
        trace: common.even,
        sum(point: MixedSpinPoint, column: EvenOrthogonalConnectedLabels): Polynomial {
          return sums(vector(point), column)[0];
        },
        values(point: MixedSpinPoint, column: EvenOrthogonalConnectedLabels): Pair {
          const v = vector(point);
          return evaluate(v, point).constituents(sums(v, column)[0]);
        },
      }),
    );
  }
  function trace(v: SpinLift, point: MixedSpinPoint): MixedSpinGraphTrace {
    const even = evaluate(v, point);
    const other = graphPullback(v, point, even, evaluate);
    if (order.forks) {
      return resolveGraph(even, other, order.pairing);
    }
    return resolveGraph(even, other, undefined, order.oddSlot);
  }
  function pair(v: SpinLift, column: EvenOrthogonalConnectedLabels): Pair {
    const [first, second] = sums(v, column);
    return Object.freeze([first, second]);
  }
  let form: 'split' | 'nonsplit' = 'split';
  if (order.oddSlot && order.minus === -1) {
    form = 'nonsplit';
  }
  const graph = Object.assign(common, {
    form,
    coveringSign: 1 as const,
    delta: order.delta,
    centralSign: (central(order, rank, order.delta) * freeVolume(order.domain)) as Sign,
    trace(point: MixedSpinPoint): MixedSpinGraphTrace {
      return trace(vector(point), point);
    },
    sums(point: MixedSpinPoint, column: EvenOrthogonalConnectedLabels): Pair {
      return pair(vector(point), column);
    },
    values(point: MixedSpinPoint, column: EvenOrthogonalConnectedLabels): GraphSpinValues {
      const v = vector(point);
      return trace(v, point).constituents(pair(v, column));
    },
  });
  if (order.forks) {
    return Object.freeze(
      Object.assign(graph, { kind: 'forks' as const, matchingSign: order.pairing }),
    );
  }
  return Object.freeze(
    Object.assign(graph, {
      kind: 'ordered' as const,
      sigma: Object.freeze([1, -1] as const),
      cyclic: order.oddSlot,
    }),
  );
}
