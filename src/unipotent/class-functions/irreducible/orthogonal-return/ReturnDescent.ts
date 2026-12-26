import { dualVolumeIndex } from '../spin-central/SpinCentre.js';
import { returnAddition, halfSpinFrameIndex } from '../assembly/HalfSpinFree.js';
import { CyclotomicHalfPolynomial as Polynomial } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { halfSpinVector } from '../half-spin/HalfSpinPositions.js';
import type { HalfSpinPoint } from '../half-spin/HalfSpinTypes.js';
import type { HalfSpinMatching } from '../half-spin-forks/HalfSpinForkTypes.js';
import { returnForkSum, type ForkDatum } from '../half-spin-forks/HalfSpinForkTori.js';
import { matchingSeries } from '../half-spin-forks/HalfSpinMatching.js';
import type { MixedSpinTrace } from '../mixed/MixedSpinTypes.js';
import { checkedSign, supported } from '../signed/SignedSpinDomain.js';
import type { Sign, SignedSpinFixed, SignedSpinFree } from '../signed/SignedSpinTypes.js';
import type { FaithfulSpinCharacter } from '../spin/FaithfulSpinCharacter.js';
import { spinLift, type SpinLift } from '../spin/SpinEvaluation.js';
import { spinConstituents } from '../spin/SpinTrace.js';
import type { ReturnOrder } from './OrthogonalReturnOrder.js';
import type { OrthogonalReturnPoint, Pair } from './OrthogonalReturnTypes.js';

/** Lift and choice of connected fork on the rational half-spin quotient of Corollary 32.4. */
export interface ReturnForkParameter {
  /** Add e₁ in the actual quotient lattice for −1. */
  readonly dualLift: Sign;
  /** Multiplicity-one fork (+1 by default), or its opposite. */
  readonly fork?: Sign;
  /** Choice of scalar extension. At a=0 this must be the dual lift. */
  readonly scalarExtension?: Sign;
}

/** Both extensions on the nonlifting coset with the signed single-return branching matrix. */
export type HalfSpinReturnFork = HalfSpinMatching<-1>;

/** Marks on the actual pullback by the diagonal class with cocycle v. */
export type ReturnPullback = Omit<
  OrthogonalReturnPoint,
  'primary' | 'orientation' | 'conjugateLift' | 'conjugateSpinor'
>;

/** Two induced characters in the volume quotient at unequal rows. */
export interface HalfSpinInducedReturn {
  /** Index of the lattice annihilating the chosen volume. */
  readonly quotient: 0 | 1;
  /** Combine the marked difference and its v-translate with the full four-row total. An already computed total may be supplied. */
  lifting(point: OrthogonalReturnPoint, pullback: ReturnPullback, total?: Polynomial): Pair;
  /** Evaluate the two induced characters off the rational Spin image. */
  nonlifting(point: HalfSpinPoint): Pair;
}

export type EvaluateReturn = (point: OrthogonalReturnPoint, vector: SpinLift) => MixedSpinTrace;

type Comparison = Pick<ReturnPullback, 'spinor' | 'lift'>;

/** The h reference in HΔ can have different comparisons from the
 * original point. The actual V_ρ pullback always supplies its own marks. */
export function referenceMarks(
  point: Comparison & Pick<OrthogonalReturnPoint, 'conjugateLift' | 'conjugateSpinor'>,
): Comparison {
  return {
    lift: point.conjugateLift ?? point.lift,
    spinor: point.conjugateSpinor ?? point.spinor,
  };
}

/** On signed support odd lengths are distinct. A nonsquare similitude
 * reverses each primitive sign, keeping even chains and free orbits. */
export function diagonalFrame<Free extends Omit<SignedSpinFree, 'phase'>>(
  primary: readonly (SignedSpinFixed | Free)[],
  marks: Comparison,
): Comparison & { readonly primary: readonly (SignedSpinFixed | Free)[] } {
  const translated = primary.map((b) => {
    if (!('eigenvalue' in b)) {
      return b;
    }
    return Object.freeze({ ...b, signs: Object.freeze(b.signs.map((s) => -s as Sign)) });
  });
  return {
    primary: Object.freeze(translated),
    lift: checkedSign(marks.lift, 'Diagonal kernel lift'),
    spinor: checkedSign(marks.spinor, 'Diagonal spinor'),
  };
}

/** Pull back the primary forms and compare in the supplied proper and covering frames. */
export function diagonalPullback(
  vector: SpinLift,
  evaluate: EvaluateReturn,
  marks: ReturnPullback,
): MixedSpinTrace {
  const frame = diagonalFrame(vector.primary, marks);
  const point = { ...marks, ...frame, orientation: vector.orientation };
  return evaluate(point, { ...vector, ...frame });
}

// The cocharacter h+ρe₁ annihilates D_n + Z(h+ηe₁) exactly
// when ρ+η+n/2 is even. At even a the ambient group is split.
function quotientIndex(order: ReturnOrder): 0 | 1 {
  if (order.oddSlot) {
    throw new RangeError('A volume quotient requires even a');
  }
  if (order.beta.toBigInt() !== 1n) {
    throw new RangeError('The marked volume must act trivially on the chosen half-spin quotient');
  }
  return dualVolumeIndex(order.domain.dimension, order.volume);
}

/** Induce the two diagonal orbits. The graph component cancels from these two sums. */
export function inducedReturn(
  order: ReturnOrder,
  evaluate: EvaluateReturn,
  ordinary: (vector: SpinLift) => Polynomial,
): HalfSpinInducedReturn {
  const quotient = quotientIndex(order);
  const {
    field: { q },
    dimension,
  } = order.domain;
  return Object.freeze({
    quotient,
    lifting(point: OrthogonalReturnPoint, pullback: ReturnPullback, total?: Polynomial): Pair {
      const v = spinLift(point, q, dimension);
      const first = evaluate(point, v);
      let difference = first.difference;
      if (supported(v.primary, -1)) {
        difference = difference.add(diagonalPullback(v, evaluate, pullback).difference);
      }
      return spinConstituents(difference, total ?? ordinary(v));
    },
    nonlifting(point: HalfSpinPoint): Pair {
      halfSpinVector(q, dimension / 2, -1, point);
      const zero = new Polynomial([]);
      return Object.freeze([zero, zero]);
    },
  });
}

function datum(
  order: ReturnOrder,
  parameter: ReturnForkParameter,
  target: 'spin' | 'half-spin',
): ForkDatum & { coveringSign: -1 } {
  const { domain, symbol, lambda, a, minus, orientation } = order;
  let quotient: 0 | 1 = 0;
  if (orientation === -1) {
    quotient = 1;
  }
  const addition = returnAddition(domain, target === 'half-spin');
  quotient = halfSpinFrameIndex(quotient, addition);
  return {
    addition,
    field: domain.field.q,
    r: symbol.rank,
    partition: order.sector.ordered[0],
    lambda,
    a,
    quotient,
    dualLift: checkedSign(parameter.dualLift, 'Half-spin dual lift'),
    fork: checkedSign(parameter.fork ?? 1, 'Orthogonal return fork'),
    minus,
    limit: domain.maximumTerms,
    coveringSign: -1,
  };
}

/** Compute the connected fork sum before passing to the quotient. */
export function connectedReturnFork(order: ReturnOrder): FaithfulSpinCharacter {
  return returnForkSum(datum(order, { dualLift: 1 }, 'spin'));
}

/** Use the unique exchange surviving the chosen lattice, with a single linear selection over q². */
export function returnExtensions(
  order: ReturnOrder,
  parameter: ReturnForkParameter,
): HalfSpinReturnFork {
  const quotient = quotientIndex(order);
  const data = datum(order, parameter, 'half-spin');
  if (data.quotient !== quotient) {
    throw new Error('The frame exchange must preserve the quotient lift');
  }
  return Object.freeze(matchingSeries(data, parameter.scalarExtension));
}
