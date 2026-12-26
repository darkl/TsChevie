import type { GraphSpinValues } from '../graph/GraphSpinTypes.js';
import { mixedDifference } from '../mixed/MixedSpinLocal.js';
import type { MixedSpinTrace, MixedSpinWord } from '../mixed/MixedSpinTypes.js';
import { mixedExpansion } from '../mixed/MixedSpinWeights.js';
import { checkedSign, supported } from '../signed/SignedSpinDomain.js';
import { spinLift, type SpinLift } from '../spin/SpinEvaluation.js';
import { spinTrace } from '../spin/SpinTrace.js';
import type { HalfSpinColumn } from '../half-spin/HalfSpinTypes.js';
import { spinColumnValue } from '../half-spin/HalfSpinSeries.js';
import type { FaithfulSpinCharacter } from '../spin/FaithfulSpinCharacter.js';
import {
  connectedReturnFork,
  diagonalPullback,
  inducedReturn,
  returnExtensions,
  type EvaluateReturn,
  type HalfSpinInducedReturn,
  type HalfSpinReturnFork,
  type ReturnForkParameter,
} from './ReturnDescent.js';
import { returnOrder, type ReturnOrder } from './OrthogonalReturnOrder.js';
import type {
  OrthogonalReturnPoint,
  OrthogonalReturnParameter,
  OrthogonalReturnTrace,
  Pair,
  ReturnSeries,
} from './OrthogonalReturnTypes.js';

/** An unequal return symbol, with two ordered spinor pairs in the given sector. */
export interface OrthogonalReturnOrdered extends ReturnSeries {
  readonly kind: 'ordered';
  /** True for the cyclic component group of order four. */
  readonly cyclic: boolean;
  /** Induce the two orbits when the marked volume acts trivially. */
  halfSpin(): HalfSpinInducedReturn;
  /** Evaluate both differences with the primitive support and orientation marks retained. */
  trace(point: OrthogonalReturnPoint): OrthogonalReturnTrace;
}

/** Equal rows on the return. The connected forks restrict to the same pair. */
export interface OrthogonalReturnFork extends ReturnSeries {
  readonly kind: 'fork';
  /** Uniform sum on Spin from either connected fork of the single return. */
  readonly ordinary: FaithfulSpinCharacter;
  /** Recover both values from a column of the same marked Spin class. */
  values(point: OrthogonalReturnPoint, column: HalfSpinColumn): Pair;
  /** Evaluate both nonlifting extensions when the marked volume acts trivially. */
  halfSpin(parameter: ReturnForkParameter): HalfSpinReturnFork;
  /** Evaluate the single signed difference on a marked class. */
  trace(point: OrthogonalReturnPoint): MixedSpinTrace;
}

/** The two possible packet sizes of the nonsquare orthogonal return. */
export type OrthogonalSpinReturn = OrthogonalReturnOrdered | OrthogonalReturnFork;

function diagonalTrace(trace: MixedSpinTrace, order: ReturnOrder): MixedSpinTrace {
  return spinTrace(
    trace.fieldSize,
    -1,
    trace.terms.map((term) => {
      if (order.firstIndex === 0) {
        const parity = (-1) ** term.c[1].length;
        return Object.freeze({
          ...term,
          coefficient: term.coefficient.mul(parity),
          contribution: term.contribution.scale(parity),
        });
      }
      const sign = order.diagonal;
      return Object.freeze({
        ...term,
        induction: term.induction.scale(sign),
        contribution: term.contribution.scale(sign),
      });
    }),
  );
}

function orderedTrace(
  order: ReturnOrder,
  point: OrthogonalReturnPoint,
  v: SpinLift,
  evaluate: EvaluateReturn,
): OrthogonalReturnTrace {
  const first = evaluate(point, v);
  let second = first;
  if (order.firstIndex === 0) {
    // Interchanging the alphabets tensors with the product of the cycle signs.
    second = diagonalTrace(first, order);
  } else if (supported(v.primary, -1)) {
    const spinor = checkedSign(point.conjugateSpinor ?? point.spinor, 'Diagonal spinor');
    const lift = checkedSign(point.conjugateLift ?? point.lift, 'Diagonal kernel lift');
    const translated = diagonalPullback(v, evaluate, { ...point, spinor, lift });
    second = diagonalTrace(translated, order);
  }
  const differences: Pair = Object.freeze([first.difference, second.difference]);
  const diagonal: Pair = Object.freeze([second.difference, first.difference.scale(order.delta)]);
  return Object.freeze({
    first,
    second,
    differences,
    diagonal,
    constituents(sums: Pair): GraphSpinValues {
      return Object.freeze([first.constituents(sums[0]), second.constituents(sums[1])] as const);
    },
  });
}

/**
 * Evaluate the signed orthogonal return over q² in a marked Spin volume sector.
 * At positive defect the first pair uses the positive large triangular space.
 * At defect zero the two input rows choose the order of the signed alphabets.
 * @param fieldSize Odd prime power.
 * @param parameter Return symbol, optional order-four partition, orientation and volume.
 * @example
 * const row = orthogonalSpinReturn(3, { symbol: [[0, 1], []], exceptional: [1] });
 * if (row.kind !== 'ordered') { throw new Error('Expected two pairs'); }
 * const { first } = row.trace({
 *   primary: [{ eigenvalue: 1, partition: [5, 1], signs: [1, 1] }], spinor: 1, lift: 1,
 * });
 * first.column(first).evaluate(3).toBigInt(); // 27n
 */
export function orthogonalSpinReturn(
  fieldSize: number | bigint,
  parameter: OrthogonalReturnParameter,
): OrthogonalSpinReturn {
  const order = returnOrder(fieldSize, parameter);
  const {
    domain: {
      dimension,
      field: { q },
    },
    sector: { ordered, beta },
    symbol,
  } = order;
  const words = mixedExpansion(order);
  function vector(point: OrthogonalReturnPoint): SpinLift {
    checkedSign(point.spinor, 'Spinor mark');
    return spinLift(point, q, dimension);
  }
  function evaluate(point: OrthogonalReturnPoint, v: SpinLift): MixedSpinTrace {
    return mixedDifference(order, words, point, v, () => 1);
  }
  const common = {
    fieldSize: q,
    dimension,
    rank: symbol.rank,
    symbol,
    form: order.form,
    delta: order.delta,
    coveringSign: -1 as const,
    ordered,
    beta,
    volume: order.volume,
    core: order.core,
    quotient: order.quotient,
  };
  if (order.equal) {
    let cache: FaithfulSpinCharacter | undefined;
    function ordinary(): FaithfulSpinCharacter {
      return (cache ??= connectedReturnFork(order));
    }
    return Object.freeze({
      ...common,
      kind: 'fork' as const,
      get weights(): readonly MixedSpinWord[] {
        return words(symbol.defect);
      },
      get ordinary(): FaithfulSpinCharacter {
        return ordinary();
      },
      values(point: OrthogonalReturnPoint, column: HalfSpinColumn): Pair {
        return evaluate(point, vector(point)).constituents(spinColumnValue(ordinary(), column));
      },
      halfSpin(parameter: ReturnForkParameter): HalfSpinReturnFork {
        return returnExtensions(order, parameter);
      },
      trace(point: OrthogonalReturnPoint): MixedSpinTrace {
        return evaluate(point, vector(point));
      },
    });
  }
  return Object.freeze({
    ...common,
    kind: 'ordered' as const,
    get weights(): readonly MixedSpinWord[] {
      return words(symbol.defect);
    },
    cyclic: order.oddSlot,
    halfSpin(): HalfSpinInducedReturn {
      return inducedReturn(order, evaluate);
    },
    trace(point: OrthogonalReturnPoint): OrthogonalReturnTrace {
      return orderedTrace(order, point, vector(point), evaluate);
    },
  });
}
