import { CyclotomicHalfPolynomial as Polynomial } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import type { Bipartition } from '../../../classical/characters/ClassicalSymbols.js';
import { pairedSumValue } from '../domino/DominoSpinCharacter.js';
import type { DominoSpinColumn, DominoSpinParameter } from '../domino/DominoSpinTypes.js';
import {
  cycleTerms,
  expansion,
  type QuadraticSpinSeriesTerm,
  type QuadraticSpinWeight,
} from '../elliptic/SpinCycleExpansion.js';
import type { QuadraticSpinFlag } from '../elliptic/TriangularTargets.js';
import { pairedOrdinary } from '../paired/PairedDomain.js';
import type {
  PairedSpinBlock,
  PairedSpinClass,
  PairedSpinCut,
  PairedSpinPrimary,
} from '../paired/PairedSpinTypes.js';
import type { QuadraticSpinReference } from '../quadratic/CuspidalSpinCharacter.js';
import { spinWeight, supported } from '../signed/SignedSpinDomain.js';
import type { Sign } from '../signed/SignedSpinTypes.js';
import type { FaithfulSpinCharacter } from '../spin/FaithfulSpinCharacter.js';
import { spinLift, type SpinLift } from '../spin/SpinEvaluation.js';
import { spinTrace, type SpinTrace } from '../spin/SpinTrace.js';
import { staircaseRatios } from './StaircaseIntersections.js';
import { staircaseOrder } from './StaircaseOrder.js';

/** A self-opposite linear or unitary slot with 2-core δ_k, k ≥ 2 (Theorem 25.1). */
export interface StaircaseSpinParameter
  extends Pick<DominoSpinParameter, 'dimension' | 'form' | 'end' | 'multiplier' | 'maximumTerms'> {
  /** Phase of x in turns with x² = −μ and the full ordinary type A partition. */
  readonly exceptional: Pick<PairedSpinBlock, 'phase' | 'partition'>;
  /** Other exchanged four-sets, retaining their scalar extensions and determinant conventions. */
  readonly blocks: readonly PairedSpinBlock[];
  /** Lift of the lengthened reference y_m in the given frame. Defaults to +1. */
  readonly referenceLift?: Sign;
}

/** One source in the combined semisimple intersection of (24.12) and (25.3). */
export interface StaircaseSpinTuple<Start = PairedSpinPrimary> {
  /** Signed cycles of the staircase quotient, linear cycles first. */
  readonly cycles: Bipartition;
  /** Positive-space primitive sign of the terminal pattern. The negative sign is ω times this. */
  readonly primitive: Sign;
  /** Block indices start with the additional exchanged factors, followed by the signed cycles. */
  readonly primaries: readonly Start[];
  /** Actual two-block cycle partition at each entry of primaries, including unitary reversal. */
  readonly sourceCycles: readonly (readonly number[])[];
}

/** Rational Spin lift in a vector frame, with separate Levi and flag marks. */
export interface StaircaseSpinPoint
  extends Pick<PairedSpinClass, 'primary' | 'orientation' | 'spinor' | 'lift'> {
  /** Common relative sign if every surviving tuple has the same transport. */
  readonly transport?: Sign;
  /**
   * Relative source transport in the chosen primitive frame. Include unique unmarked
   * flag completions. The evaluator applies the volume, spinor and lift signs separately.
   * Takes precedence over transport. The reference comparison is automatic.
   */
  transportTuple?(tuple: StaircaseSpinTuple): Sign;
  /** Spinor sign of a proper flag completion. Supply for multiple surviving models on one space. */
  complete?(flag: QuadraticSpinFlag): Sign;
  /** Full determinant or Hermitian cut sign on each additional exchanged block. */
  cut?(tuple: PairedSpinCut): Sign;
}

/** The signed Fourier columns, their sum and Clifford reconstruction at the marked lift. */
export type StaircaseSpinTrace = SpinTrace<QuadraticSpinSeriesTerm>;

/** Ordered pair for a staircase core, including both primitive patterns in type D. */
export interface StaircaseSpinCharacter {
  /** Dimension of the ambient orthogonal space. */
  readonly dimension: number;
  /** Odd prime power specifying the rational returns. */
  readonly fieldSize: bigint;
  /** Central character ω = κ(μ) on the vector kernel. */
  readonly coveringSign: Sign;
  /** Height k of the staircase. */
  readonly core: number;
  /** Number m of dominoes removed from the partition. */
  readonly relativeRank: number;
  /** Two-runner label, with runner k−1 modulo two first. */
  readonly quotient: Bipartition;
  /** λ_a on the central cocycle h = (1/2,…,1/2) in D, undefined in B. */
  readonly volumeSign: Sign | undefined;
  /** M(y₀⁻¹) on the initial mixed class, before lengthening. */
  readonly inversionSign: Sign;
  /** Reference y_m on the staircase factor alone, before adjoining other blocks. */
  readonly reference: QuadraticSpinReference;
  /** Common normalized column C_m at that reference, before the signed average. */
  readonly coefficient: Polynomial;
  /** Nonzero relative character weights φ(w)/z_w. */
  readonly weights: readonly QuadraticSpinWeight[];
  /** Sum of the two constituents on the actual Spin character lattice. */
  readonly ordinary: FaithfulSpinCharacter;
  /** Evaluate the ordered difference on the full marked vector class and covering lift. */
  trace(point: StaircaseSpinPoint): StaircaseSpinTrace;
  /** Supply the ordinary Spin column unless simultaneous reflections force the sum to vanish. */
  values(point: StaircaseSpinPoint, column?: DominoSpinColumn): readonly [Polynomial, Polynomial];
}

/**
 * Order a Spin pair by the mixed reference of Theorem 25.1 over any odd field.
 * Use dominoSpinCharacter for the empty and one-box cores. In split type D
 * specify the embedded end to fix the second primitive pattern.
 * @throws RangeError for incompatible phase, core, return, field or orientation data.
 * @example
 * const row = staircaseSpinCharacter(3, {
 *   dimension: 7, multiplier: new Rational(1, 2), blocks: [],
 *   exceptional: { phase: new Rational(1, 2), partition: [2, 1] },
 * });
 * const delta = row.trace(row.reference);
 * delta.column(delta).evaluate(3).toBigInt(); // 108n
 */
export function staircaseSpinCharacter(
  fieldSize: number | bigint,
  parameter: StaircaseSpinParameter,
): StaircaseSpinCharacter {
  const order = staircaseOrder(fieldSize, parameter);
  const {
    domain,
    core,
    relativeRank,
    quotient,
    reference,
    coefficient,
    inversionSign,
    volumeSign,
  } = order;
  const { dimension, coveringSign, field, maximumTerms } = domain;
  let ordinary: FaithfulSpinCharacter | undefined;
  let cache: readonly QuadraticSpinWeight[] | undefined;
  function weights(): readonly QuadraticSpinWeight[] {
    return (cache ??= expansion(quotient, relativeRank, maximumTerms));
  }
  function sum(): FaithfulSpinCharacter {
    return (ordinary ??= pairedOrdinary(domain));
  }
  function difference(point: StaircaseSpinPoint, vector: SpinLift): StaircaseSpinTrace {
    const lift = (reference.lift * vector.lift) as Sign;
    const mark = spinWeight(point.spinor, lift, coveringSign);
    let terms: readonly QuadraticSpinSeriesTerm[] = [];
    if (supported(vector.primary, coveringSign)) {
      const ratio = staircaseRatios(order, vector, point);
      if (ratio !== undefined) {
        terms = cycleTerms(weights(), coefficient, mark, ratio);
      }
    }
    return spinTrace(field.q, coveringSign, terms);
  }
  return Object.freeze({
    dimension,
    fieldSize: field.q,
    coveringSign,
    core,
    relativeRank,
    quotient,
    volumeSign,
    inversionSign,
    reference,
    coefficient,
    get weights(): readonly QuadraticSpinWeight[] {
      return weights();
    },
    get ordinary(): FaithfulSpinCharacter {
      return sum();
    },
    trace(point: StaircaseSpinPoint): StaircaseSpinTrace {
      return difference(point, spinLift(point, field.q, dimension));
    },
    values(
      point: StaircaseSpinPoint,
      column?: DominoSpinColumn,
    ): readonly [Polynomial, Polynomial] {
      const vector = spinLift(point, field.q, dimension);
      const trace = difference(point, vector);
      const reflections = vector.primary.filter((b) => 'eigenvalue' in b && b.signs.length > 0);
      if (coveringSign === -1 && reflections.length === 2) {
        return trace.constituents(new Polynomial([]));
      }
      if (column === undefined) {
        throw new RangeError('Supply the ordinary Spin column on the same lift');
      }
      return trace.constituents(pairedSumValue(domain, sum(), vector, column));
    },
  });
}
