import type { RationalLaurentPolynomial } from '../../../../../algebra/RationalLaurentPolynomial.js';
import type { CyclotomicHalfPolynomial } from '../../../../../algebra/CyclotomicHalfPolynomial.js';
import type { LaurentPolynomial } from '../../../../../algebra/LaurentPolynomial.js';
import type { Rational } from '../../../../../algebra/Rational.js';
import type { Bipartition } from '../../../../classical/characters/ClassicalSymbols.js';
import type { HalfSpinPoint } from '../../half-spin/HalfSpinTypes.js';
import type { PairedSpinCut } from '../../paired/PairedSpinTypes.js';
import type { Sign } from '../../signed/SignedSpinTypes.js';
import type { SpinDominoPosition } from '../../spin-exchange/ExchangeSpectrum.js';
import type { SpinFieldResidue } from '../../spin-packets/PacketShape.js';
import type { ExchangedSpinStart } from '../../spin-packets/PacketAssignments.js';
import type { SpinDualCoordinate, SpinOrbitCapacity } from '../DualOrbits.js';
import type { HalfSpinNonliftingFamily } from '../half-spin/ClassTypes.js';
import type { SpinCharacterFamily } from '../rows/SpinCharacterCatalog.js';

/** Canonical residues for disjoint primitive Frobenius orbits on four-sets.
 * Start at (k + exchanged/2 + [sign=-1] μ)/(q^degree−sign), μ=m/(q−1).
 * Take the least four-set conjugate and increasing k in each equal pool. */
export interface HalfSpinTorusDomain {
  /** Exponent m of the multiplier in the cyclic frame, zero on the class side. */
  readonly multiplierExponent: 0 | 1;
  /** Order of the residue vector supplied to polynomialValue. */
  readonly coordinates: readonly SpinDualCoordinate[];
  /** Each pool must satisfy available(q) ≥ required. */
  readonly capacities: readonly SpinOrbitCapacity[];
}

/** A logarithm in turns. For an orbit use {q^power x − μ/2 + negative/2}
 * in [0,1), with an extra power/2 on the class side. A shift is the
 * scalar (degree mod 2)/(2(sign q^degree−1)) on a selected Levi factor. */
export type HalfSpinLogarithm =
  | Rational
  | {
      readonly kind: 'orbit';
      readonly coordinate: number;
      readonly power: number;
      readonly negative: boolean;
    }
  | { readonly kind: 'residue'; readonly coordinate: number }
  | { readonly kind: 'shift'; readonly degree: number; readonly sign: Sign };

/** One summand factor(q) · dual · point in the exponent of a root of unity.
 * Reduce the sum in turns only after the complete pairing. */
export interface HalfSpinTorusPairing {
  readonly dual: HalfSpinLogarithm;
  readonly point: HalfSpinLogarithm;
  readonly factor: LaurentPolynomial;
}

/** The balanced rotation character test (29.2) selects the sign of the
 * reflected staircase reference by an integrality condition. */
export interface HalfSpinTorusCalibration {
  /** The sign is positive for trace ≡ 2 modulo 4 and negative for trace ≡ 0. */
  readonly rotationTrace: RationalLaurentPolynomial;
  readonly centralizerDimension: number;
  readonly core: number;
  readonly omega: Sign;
  readonly eta: 0 | 1;
  readonly dualLift: Sign;
}

/** Multiply the exact Green coefficient by exp(2πi Σ pairing), the optional
 * normalized absolute-trace Gauss sum, and the optional rotation sign. */
export interface HalfSpinTorusTerm {
  readonly coefficient: CyclotomicHalfPolynomial;
  readonly pairing: readonly HalfSpinTorusPairing[];
  readonly absoluteGauss?: boolean;
  readonly calibration?: HalfSpinTorusCalibration;
}

/** A local comparison in the covering frame. The fixed sign spaces form
 * one two-cycle following the free primaries in the assignment order. */
export interface HalfSpinTorusPosition {
  readonly cycles: Bipartition;
  readonly scalars: readonly {
    readonly primary: number | null;
    readonly power: number;
    readonly inverse: boolean;
  }[];
  readonly opposite: boolean;
  /** Killed volume of the calibrated nonempty staircase, before transport. */
  readonly residualVolume?: 0 | 1;
  readonly twist?: SpinDominoPosition['twist'];
  readonly refinement?: readonly number[];
  readonly paired?: {
    readonly primaries: readonly ExchangedSpinStart[];
    readonly cycles: readonly (readonly number[])[];
  };
}

/** Ordered comparisons in a symbolic Levi position. Scalar positions are
 * specified by return indices, before choosing field elements. */
export interface HalfSpinTorusMarks
  extends Pick<HalfSpinPoint, 'complete' | 'completeMaximal' | 'transport'> {
  /** Relative sign of the transported regular or triangular reference. */
  transportTuple?(position: HalfSpinTorusPosition): Sign;
  /** Mark the maximal family on the exchanged sign spaces. */
  family?(position: HalfSpinTorusPosition): Sign;
  /** Determinant cut after removing the free scalar. */
  cut?(selection: PairedSpinCut<ExchangedSpinStart>): Sign;
  /** Optional bound on the number of positions in one expansion. */
  readonly maximumTerms?: number;
}

/** Select this branch by the source's central congruence and the
 * affine parity of the class frame. The terms already include Clifford division. */
export interface HalfSpinTorusBranch {
  readonly source: SpinCharacterFamily;
  readonly orientation: 'even' | 'odd';
  readonly terms: readonly HalfSpinTorusTerm[];
}

/** Nonlifting half-spin value with independent character and class starts.
 * Field sizes are odd prime powers of the indicated residue modulo eight. */
export interface HalfSpinTorusExpression {
  readonly residue: SpinFieldResidue;
  /** Dual cyclic starts, subject to the source's volume congruence. */
  readonly character: HalfSpinTorusDomain;
  /** Class starts in the ordinary cyclic convention for negative Frobenius. */
  readonly eigenvalues: HalfSpinTorusDomain;
  /** The proper class end is odd when offset + Σ weights[j] k[j] is odd. */
  readonly orientation: HalfSpinNonliftingFamily['orientation'];
  /** Select by both source eligibility and class orientation. An empty sum is zero. */
  readonly branches: readonly HalfSpinTorusBranch[];
  /** Check both sets of starts and resolve the marked phases. The result
   * retains all polynomial powers of √q. */
  polynomialValue(
    fieldSize: number | bigint,
    character?: readonly (number | bigint)[],
    eigenvalues?: readonly (number | bigint)[],
  ): CyclotomicHalfPolynomial;
}
