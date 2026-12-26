import { CyclotomicHalfPolynomial as Polynomial } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import type { ClassicalSymbol } from '../../../classical/characters/ClassicalSymbols.js';
import { selectOrthogonalBlock } from '../../symbolic/orthogonal/OrthogonalBlockClasses.js';
import { orthogonalInductionSign } from '../orthogonal/OrthogonalCharacterTori.js';
import { returnOrder, type ReturnOrder } from '../orthogonal-return/OrthogonalReturnOrder.js';
import type {
  OrthogonalReturnParameter,
  OrthogonalReturnPoint,
} from '../orthogonal-return/OrthogonalReturnTypes.js';
import { doubledCycles, ordinaryMonomials } from '../spin/SpinReturnTori.js';
import { checkedSign } from '../signed/SignedSpinDomain.js';
import type { Sign } from '../signed/SignedSpinTypes.js';
import { spinLift, spinTermCounter, type SpinLift } from '../spin/SpinEvaluation.js';
import {
  returnBlock,
  returnIntersections,
  returnTarget,
  type ReturnTarget,
} from './ReturnPoint.js';
import { returnSources, referenceSymbol, type OrthogonalReturnSource } from './ReturnSources.js';

/** Primary data in the proper frame. Use the marked half-determinant for the chosen lift. */
export type OrdinaryReturnPoint = Pick<OrthogonalReturnPoint, 'primary' | 'orientation' | 'lift'>;

/** Rational normalization of the ordinary components of Theorem 33.3 on a marked Spin class. */
export interface OrthogonalReturnComponents {
  /** √2 X at unequal rows, the full sum of four members in the splitting sector. At equal rows this is X. */
  readonly total: Polynomial;
  /** √2 Z in the largest-single convention. Zero for a fixed symbol. */
  readonly graph: Polynomial;
}

/** Complete ordinary return formula for both Witt signs, including the second slot. */
export interface OrthogonalReturnSum {
  readonly dimension: number;
  readonly fieldSize: bigint;
  readonly form: 'split' | 'nonsplit';
  readonly symbol: ClassicalSymbol;
  /** Coefficients of the two components before appending the type A factor and fixing the primitive signs. */
  readonly sources: readonly OrthogonalReturnSource[];
  /** Evaluate at the identity or a native connected SO unipotent label and its kernel translate. */
  unipotent(column?: string, lift?: Sign): OrthogonalReturnComponents;
  /** Evaluate at a marked Spin lift. No spinor transporter or flag completions are needed. */
  value(point: OrdinaryReturnPoint): OrthogonalReturnComponents;
}

const zero = new Polynomial([]);

// The lower indices use only the pure return, even when the
// requested value has an x slot. A given height needs both forms.
type ReturnSpectrum = Pick<
  ReturnOrder,
  'symbol' | 'form' | 'delta' | 'orientation' | 'volume' | 'minus' | 'two'
> & {
  readonly domain: Pick<
    ReturnOrder['domain'],
    'dimension' | 'field' | 'maximumTerms' | 'freeFactors' | 'multiplier' | 'ordinaryFrame'
  >;
};

function sourceSigns(order: ReturnSpectrum) {
  const {
    domain: {
      field: { q },
      maximumTerms,
    },
  } = order;
  const cache = new Map<number, Sign>();
  function sign(h: number, form: Sign): Sign {
    if (h <= 1) {
      return 1;
    }
    const key = h * form;
    const prior = cache.get(key);
    if (prior !== undefined) {
      return prior;
    }

    const d = 2 * h;
    const partition = Array.from({ length: d }, (_, i) => 2 * d - 1 - 2 * i);
    const signs = partition.map(() => order.two);
    signs[0] = (order.two * form) as Sign;
    const plus = returnBlock({ eigenvalue: 1, partition, signs }, order);
    const flat: ReturnTarget = { plus, free: [], reverse: false, lift: 1 };
    const count = spinTermCounter(maximumTerms, 'Orthogonal sign calculation exceeds maximumTerms');
    let lower = zero;
    for (const source of returnSources(referenceSymbol(h, form), maximumTerms)) {
      if (source.height === h) {
        continue;
      }
      const value = returnIntersections(flat, q, 1, source.height, doubledCycles(source), count);
      if (!value.isZero) {
        lower = lower.add(value.scale(source.coefficient.mul(sign(source.height, source.form))));
      }
    }
    // Specialization is used only for the congruence of §33.4.
    const residue = lower
      .scale(2n ** BigInt(h - 1))
      .evaluate(q)
      .toBigInt();
    const D = BigInt(d);
    const leading = q ** ((D ** 3n - D) / 6n);
    const modulus = 2n ** BigInt(h);
    for (const candidate of [1, -1] as const) {
      if ((residue + BigInt(candidate) * leading) % modulus === 0n) {
        cache.set(key, candidate);
        return candidate;
      }
    }
    throw new Error('The ordinary orthogonal source failed the integral sign test');
  }
  return sign;
}

/** Use the same normalized dual frame for the sum, the signed differences and the descent. */
export function ordinaryReturn(order: ReturnSpectrum): {
  readonly ordinary: OrthogonalReturnSum;
  valueAt(vector: SpinLift): OrthogonalReturnComponents;
} {
  const {
    symbol,
    form,
    domain: {
      dimension,
      field: { q },
      maximumTerms,
    },
    delta,
  } = order;
  const { freeFactors, multiplier, ordinaryFrame } = order.domain;
  const orientation = (order.orientation * ordinaryFrame) as Sign;
  let residual: 'split' | 'nonsplit' = 'split';
  if (delta === -1) {
    residual = 'nonsplit';
  }
  const rankSign = orthogonalInductionSign({ rank: dimension / 2, form }, freeFactors, {
    rank: 2 * symbol.rank,
    form: residual,
  });
  let determinant = order.minus ** (dimension / 2);
  if (form === 'nonsplit') {
    determinant = -determinant;
  }
  const sign = sourceSigns(order);
  let sources: readonly OrthogonalReturnSource[] | undefined;
  let terms: ReturnType<typeof ordinaryMonomials<OrthogonalReturnSource>> | undefined;
  function expansion(): readonly OrthogonalReturnSource[] {
    return (sources ??= returnSources(symbol, maximumTerms));
  }
  function evaluate(target: ReturnTarget): OrthogonalReturnComponents {
    const count = spinTermCounter(
      maximumTerms,
      'Orthogonal return intersections exceed maximumTerms',
    );
    let total = zero,
      graph = zero;
    terms ??= ordinaryMonomials({ freeFactors, maximumTerms, multiplier }, expansion());
    for (const term of terms) {
      const {
        source: { height, form: initial },
        cycles,
      } = term;
      const local = returnIntersections(target, q, orientation, height, cycles, count);
      if (local.isZero) {
        continue;
      }
      const value = local.scale(term.coefficient.mul(rankSign * sign(height, initial)));
      if (height % 2 === 0) {
        total = total.add(value);
      } else {
        graph = graph.add(value);
      }
    }
    return Object.freeze({ total, graph });
  }
  function valueAt(vector: SpinLift): OrthogonalReturnComponents {
    return evaluate(returnTarget(vector, q, order.volume));
  }
  const ordinary: OrthogonalReturnSum = Object.freeze({
    dimension,
    fieldSize: q,
    form,
    symbol,
    get sources(): readonly OrthogonalReturnSource[] {
      return expansion();
    },
    unipotent(column?: string, lift: Sign = 1): OrthogonalReturnComponents {
      const plus = selectOrthogonalBlock(dimension / 2, column, form);
      return evaluate({
        plus,
        free: [],
        reverse: column !== undefined && plus.orbit.labels[0] !== column,
        lift: checkedSign(lift, 'Spin lift'),
      });
    },
    value(point: OrdinaryReturnPoint): OrthogonalReturnComponents {
      const vector = spinLift(point, q, dimension, determinant as Sign);
      return valueAt(vector);
    },
  });
  return { ordinary, valueAt };
}

/**
 * Compute the ordinary total and graph component on a nonsquare orthogonal return.
 * Use orthogonalSpinReturn for the assignment to the two individual differences.
 * @param fieldSize Odd prime power.
 * @param parameter Orthogonal return symbol, second partition and marked frame.
 * @example
 * const sum = orthogonalReturnSum(3, {symbol: [[0,1],[]], exceptional: [1]});
 * sum.unipotent().total.evaluate(3).toBigInt(); // 896n
 */
export function orthogonalReturnSum(
  fieldSize: number | bigint,
  parameter: OrthogonalReturnParameter,
): OrthogonalReturnSum {
  return ordinaryReturn(returnOrder(fieldSize, parameter, false)).ordinary;
}
