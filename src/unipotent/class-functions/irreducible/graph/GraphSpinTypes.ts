import type { CyclotomicHalfPolynomial as Polynomial } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import type {
  ClassicalSymbol,
  SymbolRows,
} from '../../../classical/characters/ClassicalSymbols.js';
import type { EvenOrthogonalConnectedLabels } from '../../catalogs/orthogonal/EvenOrthogonalJordanTypes.js';
import type { QuadraticSpinFlag } from '../elliptic/TriangularTargets.js';
import type { OrthogonalJordanCharacter } from '../orthogonal/OrthogonalCharacterTypes.js';
import type {
  PairedSpinFlag,
  PairedSpinPrimary,
  PairedSpinTransport,
} from '../paired/PairedSpinTypes.js';
import type { Sign, SignedSpinClass } from '../signed/SignedSpinTypes.js';
import type { SpinTrace } from '../spin/SpinTrace.js';
import type { GraphSpinTransform, GraphSpinWeight } from './GraphSpinWeights.js';

/** Two copies of the same even symbol in a square-multiplier orthogonal series. */
export interface GraphSpinParameter {
  /** Connected symbol on one orthogonal factor. Its rank r gives ambient dimension 4r. */
  readonly symbol: SymbolRows;
  /** Relative orientation of the two matching frames for equal rows. Defaults to +1. */
  readonly matching?: Sign;
  /** Limit on terms of each expansion and on local flag and scalar assignments. */
  readonly maximumTerms?: number;
}

/** One marked term of (28.7) or (28.10), before the quadratic scalar and kernel signs. */
export interface GraphSpinPosition extends GraphSpinWeight {
  /** Scalar positions in signed cycle order. */
  readonly primaries: readonly PairedSpinPrimary[];
  /** First or reflected end on the vacuum. Absent on a positive starting line. */
  readonly end?: Sign;
  /** Opposite covering position when both fixed spaces occur on the vacuum. */
  readonly opposite: boolean;
  /** Sign space carrying the larger triangular seed. Absent on the vacuum. */
  readonly large?: Sign;
}

/** A marked vector projection in Ω⁺. The central kernel of Spin acts trivially. */
export interface GraphSpinPoint
  extends Pick<SignedSpinClass, 'primary' | 'orientation' | 'spinor'> {
  /** Either lift is allowed. Defaults to +1. */
  readonly lift?: Sign;
  /** Proper conjugator sign after pullback by the fixed nonsquare similitude.
   * Required on the support with no odd chains. On the all-negative pattern
   * the default reference is the transport of the all-positive one. */
  readonly conjugateSpinor?: Sign;
  /** Common transport sign when the regular tuples have constant comparison. */
  readonly transport?: Sign;
  /** Transport the source references to the actual centralizer. On the
   * vacuum include the maximal family for each occupied fixed space. */
  transportTuple?(tuple: GraphSpinPosition): PairedSpinTransport;
  /** Proper flag completion and actual maximal family on an even fixed space. */
  complete?(flag: PairedSpinFlag): { readonly spinor: Sign; readonly family: Sign };
  /** Proper flag completion above a positive starting line. */
  completeSeed?(flag: QuadraticSpinFlag): Sign;
}

/** The local signed induction with its matrix coefficient. */
export interface GraphSpinTerm extends GraphSpinWeight {
  /** J_w F_p, with both ends on the vacuum. */
  readonly induction: Polynomial;
  /** The contribution of this cycle type to E_U. */
  readonly contribution: Polynomial;
}

/** Section 28 even trace in the marked beta-set order. */
export type GraphSpinEven<T = GraphSpinTerm> = SpinTrace<T>;

/** Two signed differences in the same order as the ordinary SO rows. */
export interface GraphSpinTrace<T = GraphSpinTerm> {
  /** E_U and its actual nonsquare pullback. */
  readonly even: GraphSpinEven<T>;
  readonly transported: GraphSpinEven<T>;
  /** The unscaled component Fourier sum for a nondegenerate symbol, using +i on the second difference in a cyclic component. */
  readonly fourier?: Polynomial;
  /** Even then odd for a nondegenerate symbol, matching then opposite for forks. */
  readonly differences: readonly [Polynomial, Polynomial];
  /** Combine with the two ordinary SO row values on this class. */
  constituents(sums: readonly [Polynomial, Polynomial]): GraphSpinValues;
}

/** Four individual values grouped by the two ordinary SO rows, sum first in each pair. */
export type GraphSpinValues = readonly [
  readonly [Polynomial, Polynomial],
  readonly [Polynomial, Polynomial],
];

interface Common extends GraphSpinTransform {
  /** Odd field size, including extension fields. */
  readonly fieldSize: bigint;
  /** Rank of each dual factor in SO(4r). */
  readonly rank: number;
  /** The unordered connected label. */
  readonly symbol: ClassicalSymbol;
  /** Common dual Witt sign, determined by the half-defect. */
  readonly delta: Sign;
  /** Scalar at vector minus identity, δκ(−1)^r. */
  readonly centralSign: Sign;
  /** The two Section 6 ordinary SO rows in the order of the differences. */
  readonly ordinary: readonly [OrthogonalJordanCharacter, OrthogonalJordanCharacter];
  /** Evaluate only the reflection-even difference E_U. */
  even(point: GraphSpinPoint): GraphSpinEven;
  /** Compute both differences, and the signed Fourier sum for nondegenerate symbols. */
  trace(point: GraphSpinPoint): GraphSpinTrace;
  /** Compute both ordinary SO row sums from the marked vector primaries and native SO columns. */
  sums(
    point: GraphSpinPoint,
    column: EvenOrthogonalConnectedLabels,
  ): readonly [Polynomial, Polynomial];
  /** Evaluate all four constituents on the same marked vector class. */
  values(point: GraphSpinPoint, column: EvenOrthogonalConnectedLabels): GraphSpinValues;
}

/** Nondegenerate equal symbols. The two extension tests are ε κ(2). */
export interface GraphSpinOrdered extends Common {
  readonly kind: 'ordered';
  /** Spinor signs of the supporting improper classes, in row order. */
  readonly sigma: readonly [1, -1];
}

/** Equal rows with the relative forks in the actual matching frames. */
export interface GraphSpinForks extends Common {
  readonly kind: 'forks';
  /** The component pairing λ_b(∂h₀) at the matching exchange. */
  readonly matchingSign: Sign;
}

/** Ordered pure orthogonal spinor pairs of Section 28. */
export type GraphSpinCharacter = GraphSpinOrdered | GraphSpinForks;
