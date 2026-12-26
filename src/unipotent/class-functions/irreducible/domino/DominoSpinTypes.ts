import type { CyclotomicHalfPolynomial } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import type { Rational } from '../../../../algebra/Rational.js';
import type { MixedClasses } from '../../../../conjugacy/MixedClasses.js';
import type { MixedClass } from '../../../../conjugacy/MixedClassTypes.js';
import type { Bipartition } from '../../../classical/characters/ClassicalSymbols.js';
import type { DeligneLusztigMixedOptions } from '../../DeligneLusztigMixedTypes.js';
import type { SpinGreenTerm } from '../elliptic/SpinGreenTypes.js';
import type {
  PairedSpinBlock,
  PairedSpinClass,
  PairedSpinFlag,
  PairedSpinPrimary,
  PairedSpinTransport,
} from '../paired/PairedSpinTypes.js';
import type { Sign, SignedSpinFixed } from '../signed/SignedSpinTypes.js';
import type { FaithfulSpinCharacter } from '../spin/FaithfulSpinCharacter.js';
import type { SpinTrace } from '../spin/SpinTrace.js';

/** Marked similitude lift and partitions for Theorem 19.1. Phases are in turns. */
export interface DominoSpinParameter {
  readonly dimension: number;
  /** In type D use split form of even rank and specify the embedded end. */
  readonly form?: 'split';
  /** Relative to uniform x on the exceptional slot and the chosen sides of the four-sets. */
  readonly end?: Sign;
  readonly multiplier: Rational;
  /** A representative with x² = −μ and its minimal-core partition. Omit for a free spectrum. */
  readonly exceptional?: Pick<PairedSpinBlock, 'phase' | 'partition'>;
  /** One chosen side per orbit of exchanged slots, with its common partition. */
  readonly blocks: readonly Pick<PairedSpinBlock, 'degree' | 'sign' | 'phase' | 'partition'>[];
  /** Product of the additive scales' quadratic signs on the active simple roots. Defaults to +1. */
  readonly additiveScaleProduct?: Sign;
  /** Bound for Weyl classes, rational intersections and completed flag terms. */
  readonly maximumTerms?: number;
}

/** One cycle of two-spaces in the minimal Levi, in its marked dual coordinates. */
export interface DominoSpinCycle {
  /** Index of the exchanged orbit, or null for a cycle of the distinguished signed permutation. */
  readonly block: number | null;
  /** Cycle length over the ground field. */
  readonly degree: number;
  readonly sign: Sign;
  /** Exponent on the scalar of the first two-space in the doubled determinant lift. */
  readonly weight: bigint;
}

/** One class of the fixed Weyl coset and its coefficient in Theorem 19.1 or 20.1. */
export interface DominoSpinTwist {
  /** Signed permutation b(w) before the based Frobenius on the exceptional slot. */
  readonly exceptional: Bipartition;
  /** Actual permutations r_i(w) on the exchanged slots, including dual reversals. */
  readonly returns: readonly (readonly number[])[];
  /** All signed cycles on the hyperbolic two-spaces, in assignment order. */
  readonly cycles: readonly DominoSpinCycle[];
  /** Product character divided by the order of the twisted centralizer, before the rank signs. */
  readonly coefficient: Rational;
}

/** A distinct point of the minimal Levi centre in the supplied semisimple class. */
export interface DominoSpinPoint {
  readonly twist: DominoSpinTwist;
  /** The block index here counts cycles in twist.cycles. Each entry describes one two-space orbit. */
  readonly primaries: readonly PairedSpinPrimary[];
  /** The second conjugate central lift when both fixed spaces occur. */
  readonly opposite: boolean;
}

/** Cayley frames on one fixed space, including the residual SL₂ model in odd rank. */
export interface DominoSpinFlag extends PairedSpinFlag {
  /** Regular three-space left after the last flag step, when present. */
  readonly residual?: SignedSpinFixed;
}

/** A marked rational Jordan class for the pinned difference. */
export interface DominoSpinClass
  extends Pick<PairedSpinClass, 'primary' | 'orientation' | 'spinor' | 'lift'> {
  /** Proper frame sign at the marked representative, and the maximal family in residual dimension zero. */
  complete(flag: DominoSpinFlag): { readonly spinor: Sign; readonly family?: Sign };
  /**
   * Transport the regular Levi tuple to the source with Y(v_h)=1. Include
   * the actual maximal families in even fixed spaces. On unipotent points
   * and their kernel translates the embedding and mark are automatic.
   */
  transport?(point: DominoSpinPoint): PairedSpinTransport;
}

/** A normalized term and its contribution to the difference of the ordered characters. */
export interface DominoSpinTerm extends SpinGreenTerm {
  readonly twist: DominoSpinTwist;
  readonly contribution: CyclotomicHalfPolynomial;
}

/** The signed trace with its individual fixed Weyl coset terms. */
export interface DominoSpinTrace extends SpinTrace<DominoSpinTerm> {}

/** A reference unipotent column name, or the actual rational mixed class including its lift. */
export type DominoSpinColumn =
  | string
  | {
      readonly mixed: MixedClasses;
      readonly selected?: number | MixedClass;
      readonly options?: Omit<DeligneLusztigMixedOptions, 'character'>;
    };

/** Pinned Fourier difference on the minimal Levi, common to Theorems 19.1 and 20.1. */
export interface SpinWeylDifference {
  /** Dimension of the ambient orthogonal space. */
  readonly dimension: number;
  /** Odd prime power fixing the rational forms and scalar characters. */
  readonly fieldSize: bigint;
  /** Character of the kernel of Spin → Ω on either constituent. */
  readonly coveringSign: Sign;
  /** The product ε_G ε_C. */
  readonly rankSign: Sign;
  /** The simple-root product c_a, with the specified pinned additive scales. */
  readonly gaussProduct: CyclotomicHalfPolynomial;
  /** Nonzero Fourier coefficients, evaluated independently of the target class. */
  readonly twists: readonly DominoSpinTwist[];
  /**
   * Compute the first row minus the second. The trace keeps the individual
   * signed permutation terms. Call `constituents(sum)` on it when the full
   * ordinary sum on this same covering lift is already available.
   */
  trace(point: DominoSpinClass): DominoSpinTrace;
}

/** Two ordered Spin characters over a minimal-core label. */
export interface DominoSpinCharacter extends SpinWeylDifference {
  /** The two runners with parity l−1 first, for m ≡ l modulo two. */
  readonly quotient: Bipartition;
  /** Complete ordinary pair sum on the same Spin lattice. */
  readonly ordinary: FaithfulSpinCharacter;
  /**
   * Evaluate both rows at the same point. Supply the ordinary Green column
   * above 1, or a mixed class labelled with the actual lift.
   */
  values(
    point: DominoSpinClass,
    column: DominoSpinColumn,
  ): readonly [CyclotomicHalfPolynomial, CyclotomicHalfPolynomial];
}
