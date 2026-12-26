import { identifyCocycle } from '../spin-central/ReturnAction.js';
import { returnCentre } from '../spin-central/SpinOrbits.js';
import {
  ordinaryReturn,
  type OrthogonalReturnSum,
  type OrdinaryReturnPoint,
} from '../ordinary-return/OrthogonalReturnSum.js';
import { returnAssignment } from '../ordinary-return/ReturnAssignment.js';
import type { GraphSpinValues } from '../graph/GraphSpinTypes.js';
import { mixedDifference, type MixedComponent } from '../mixed/MixedSpinLocal.js';
import type { MixedSpinTrace, MixedSpinWord } from '../mixed/MixedSpinTypes.js';
import { mixedExpansion } from '../mixed/MixedSpinWeights.js';
import { supported } from '../signed/SignedSpinDomain.js';
import { markedSpinLift, type SpinLift } from '../spin/SpinEvaluation.js';
import { spinTrace } from '../spin/SpinTrace.js';
import type { HalfSpinColumn } from '../half-spin/HalfSpinTypes.js';
import { spinColumnValue } from '../half-spin/HalfSpinSeries.js';
import type { FaithfulSpinCharacter } from '../spin/FaithfulSpinCharacter.js';
import {
  connectedReturnFork,
  diagonalPullback,
  inducedReturn,
  referenceMarks,
  returnExtensions,
  type EvaluateReturn,
  type HalfSpinInducedReturn,
  type HalfSpinReturnFork,
  type ReturnForkParameter,
  type ReturnPullback,
} from './ReturnDescent.js';
import { returnOrder, type ReturnOrder, type ReturnShape } from './OrthogonalReturnOrder.js';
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
  /** Both ordinary components, in the largest-single convention of §33. */
  readonly ordinary: OrthogonalReturnSum;
  /** Match each ordinary sum to its own difference, even when both differences vanish. */
  pairSums(point: OrdinaryReturnPoint): Pair;
  /** The four individual values, ordered first by difference and then by spinor sign. */
  values(point: OrthogonalReturnPoint): GraphSpinValues;
  /** Recover the cocycle index of h in (32.2) from Δ pulled back by the
   * actual similitude for the marked volume. Reuse it as diagonalCocycle
   * on this spectrum, including at classes where both differences vanish.
   * @throws RangeError if the column does not separate the signs or the marks disagree. */
  diagonalCocycle(point: OrthogonalReturnPoint, pullback: ReturnPullback): 0 | 1;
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
  /** Evaluate both values, optionally using a precomputed column of the same marked class. */
  values(point: OrthogonalReturnPoint, column?: HalfSpinColumn): Pair;
  /** Evaluate both nonlifting extensions when the marked volume acts trivially. */
  halfSpin(parameter: ReturnForkParameter): HalfSpinReturnFork;
  /** Evaluate the single signed difference on a marked class. */
  trace(point: OrthogonalReturnPoint): MixedSpinTrace;
}

/** The two possible packet sizes of the nonsquare orthogonal return. */
export type OrthogonalSpinReturn = OrthogonalReturnOrdered | OrthogonalReturnFork;

/** Apply H to the signed alphabets at defect zero or to the translated primitive at positive defect. */
export function diagonalTerms(
  terms: readonly MixedComponent[],
  order: ReturnShape,
): readonly MixedComponent[] {
  return terms.map((term) => {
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
  });
}

function diagonalTrace(trace: MixedSpinTrace, order: ReturnShape): MixedSpinTrace {
  return spinTrace(trace.fieldSize, -1, diagonalTerms(trace.terms, order));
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
    const translated = diagonalPullback(v, evaluate, { ...point, ...referenceMarks(point) });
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
    sector: { ordered },
    beta,
    symbol,
  } = order;
  const words = mixedExpansion(order);
  const sums = ordinaryReturn(order);

  const vector = markedSpinLift(q, dimension);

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
    centre: returnCentre(order, beta),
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
      values(point: OrthogonalReturnPoint, column?: HalfSpinColumn): Pair {
        const v = vector(point);
        const signed = evaluate(point, v);
        if (column === undefined) {
          return signed.constituents(sums.valueAt(v).total);
        }
        return signed.constituents(spinColumnValue(ordinary(), column));
      },
      halfSpin(parameter: ReturnForkParameter): HalfSpinReturnFork {
        return returnExtensions(order, parameter);
      },
      trace(point: OrthogonalReturnPoint): MixedSpinTrace {
        return evaluate(point, vector(point));
      },
    });
  }
  const match = returnAssignment(order);
  return Object.freeze({
    ...common,
    kind: 'ordered' as const,
    ordinary: sums.ordinary,
    pairSums(point: OrdinaryReturnPoint): Pair {
      return match(sums.ordinary.value(point));
    },
    values(point: OrthogonalReturnPoint): GraphSpinValues {
      const v = vector(point);
      const trace = orderedTrace(order, point, v, evaluate);
      return trace.constituents(match(sums.valueAt(v)));
    },
    get weights(): readonly MixedSpinWord[] {
      return words(symbol.defect);
    },
    cyclic: order.oddSlot,
    diagonalCocycle(point: OrthogonalReturnPoint, pullback: ReturnPullback): 0 | 1 {
      const v = vector(point);
      const { second } = orderedTrace(order, point, v, evaluate);
      const value = second.difference.evaluate(q);
      if (value.a.isZero && value.b.isZero) {
        throw new RangeError('Use a separating class with nonzero HΔ for the diagonal pullback');
      }
      const actual = diagonalPullback(v, evaluate, pullback).difference;
      return identifyCocycle(order, (sign) => actual.add(second.difference.scale(-sign)).isZero);
    },
    halfSpin(): HalfSpinInducedReturn {
      return inducedReturn(order, evaluate, (v) => sums.valueAt(v).total);
    },
    trace(point: OrthogonalReturnPoint): OrthogonalReturnTrace {
      return orderedTrace(order, point, vector(point), evaluate);
    },
  });
}
