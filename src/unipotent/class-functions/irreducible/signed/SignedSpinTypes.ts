import type {
  CyclotomicHalfInput,
  CyclotomicHalfPolynomial,
} from '../../../../algebra/CyclotomicHalfPolynomial.js';
import type { Rational } from '../../../../algebra/Rational.js';
import type { EvenOrthogonalLabel } from '../../symbolic/ConstrainedExpressionTypes.js';
import type { DecoratedTraceOrbit } from '../../catalogs/TraceOrbits.js';
import type { GeneralLinearJordanCharacter } from '../type-a/LinearCharacterTypes.js';
import type { SignedSpinStartingPair } from './StartingPairTypes.js';

export type Sign = 1 | -1;
type Orientation = EvenOrthogonalLabel['orientation'];

/** Cayley chains on a fixed eigenspace, with the primitive quadratic determinants. */
export interface SignedSpinFixed {
  readonly eigenvalue: Sign;
  /** Nonincreasing lengths. Each even part has even multiplicity. */
  readonly partition: readonly number[];
  /** One determinant sign of B(v,L^(r-1)v)/2 per distinct odd length r, longest first. */
  readonly signs: readonly Sign[];
}

/** A reciprocal pair with trace degree d and return sign +1 (linear) or −1 (unitary). */
export interface SignedSpinFree extends DecoratedTraceOrbit {
  /** Additive torsion coordinate of one eigenvalue, of exact q-period d or 2d respectively. */
  readonly phase: Rational;
}

/** A marked primary of the vector image. Keep one entry for both sides of a reciprocal pair. */
export type SignedSpinPrimary = SignedSpinFixed | SignedSpinFree;

interface SignedFactors {
  /** GL(2m) row in Green's parametrization, before compression. */
  readonly linear: GeneralLinearJordanCharacter;
  /** One exponent per dual factor, in the cyclic group of order q^degree−1. */
  readonly character: readonly (number | bigint)[];
  /** Dimension of the perpendicular Levi factor W. */
  readonly residualDimension: number;
  /** Required in even dimension, including the maximal split case. */
  readonly form?: 'split' | 'nonsplit';
  /** Chosen family of the reference maximal isotropic space when W is zero. */
  readonly maximalFamily?: Sign;
  /** Ordered difference of a self-twisted residual row at the reference points of W.
   * Pass a starting pair for the built-in reference models, or a marked callback.
   * Required in dimension at least three. Dimensions zero and one use the scalar rule. */
  readonly residual?:
    | SignedSpinStartingPair
    | ((primary: readonly SignedSpinPrimary[], orientation: Orientation) => CyclotomicHalfInput);
  /** By default check the cuspidal Mackey criterion. Use 'certified' only with an
   * independent proof that the full rational product is irreducible. */
  readonly irreducibility?: 'cuspidal' | 'certified';
  /** Scale of the absolute-trace additive character in the linear involution. Default +1. */
  readonly additiveCharacterSquareClass?: Sign;
  /** Term budget for each ordinary Green expansion of the compressed row. */
  readonly maximumTerms?: number;
}

/** A rational parabolic product with factorwise quadratic self-twist.
 * The standard GSpin scalar character has the specified exponent modulo q−1. */
export type SignedSpinProduct = SignedFactors &
  (
    | { readonly group: 'SO' }
    | { readonly group: 'GSpin'; readonly scalarExponent: number | bigint }
  );

/** First bottom space E + T in a length-r primitive space. For GL, E is the full selection. */
export interface SignedSpinSelection {
  readonly length: number;
  readonly selected: number;
  readonly radical: number;
}

/** Coordinate representative of a second bottom space, with projection to D + T the identity. */
export interface SignedSpinComplement {
  readonly length: number;
  /** Dimension i of D, from the nondegenerate first selection two lengths higher. */
  readonly fromAbove: number;
  /** Dimension j of the untouched R. */
  readonly untouched: number;
  /** Dimension l of T. */
  readonly radical: number;
  /** Coefficient in r = ρz on the two orthogonal lines, zero if absent. */
  readonly direction: Sign | 0;
  /** Square class of the rank-one S in w = Sy/2, zero for S = 0. */
  readonly diagonal: Sign | 0;
}

/** One ordered flag quotient. Within a length take D before T and concatenate adjacent pairs (Lw,w). */
export interface SignedSpinColumn {
  /** Index in the original primary list. */
  readonly primary: number;
  /** Whether the inverse member of a positive pair is selected. */
  readonly inverse: boolean;
  /** Frobenius degree of the selected eigenvalue, twice the trace degree for a unitary return. */
  readonly degree: number;
  /** Number of adjacent pairs over the eigenvalue field. */
  readonly width: number;
  readonly first: readonly SignedSpinSelection[];
  readonly second: readonly SignedSpinComplement[];
  /** Remaining primary on the paired space. Omitted when this step exhausts it. */
  readonly quotient?: SignedSpinPrimary;
}

/** A representative flag for a marked input, before completion to a proper isometry. */
export interface SignedSpinFrame {
  /** SO orientation of the input reference point. */
  readonly orientation: Orientation;
  readonly columns: readonly SignedSpinColumn[];
  /** Perpendicular quotient, in the original primary order with empty blocks dropped. */
  readonly residual: readonly SignedSpinPrimary[];
  /** Phase of det(y)^−1 for the compressed GL element y.
   * Its square is the residual Clifford norm in general spin. */
  readonly scalar: Rational;
}

/** Markings of a completion at the reference class, before applying the input conjugator and lift. */
export interface SignedSpinCompletion {
  /** Quadratic spinor norm of the proper frame completion. */
  readonly spinor: Sign;
  /** Family of the completed space, required exactly when the residual dimension is zero. */
  readonly family?: Sign;
  /** SO orientation of the residual projection, required for a split isometry orbit. */
  readonly residualOrientation?: Orientation;
  /** Spinor mark of the transported residual point for dim W ≥ 3. */
  readonly residualSpinor?: Sign;
  /** In GSpin, sign of the spin lift left after dividing by the frame scalar, even for dim W ≤ 1. */
  readonly residualLift?: Sign;
}

/** The reference class and actual signed point z^i h x₀ h^−1 of the subgroup. */
export interface SignedSpinClass {
  readonly primary: readonly SignedSpinPrimary[];
  /** SO orientation relative to the reference pairs and primitive forms.
   * Choose even or odd when neither fixed partition contains an odd part. */
  readonly orientation?: Orientation;
  /** Quadratic spinor norm of h. */
  readonly spinor: Sign;
  /** Sign (−1)^i of the actual covering lift, required in GSpin. */
  readonly lift?: Sign;
  /** Supply the geometric marks of each surviving coordinate representative at x₀.
   * This map is independent of the inducing characters and their values. */
  readonly complete: (frame: SignedSpinFrame) => SignedSpinCompletion;
}

/** A surviving term of the signed recursion with the two independent weights exposed. */
export interface SignedSpinTerm {
  readonly frame: SignedSpinFrame;
  readonly completion: SignedSpinCompletion;
  /** Linear flag coefficient from Proposition 16.5. */
  readonly linear: CyclotomicHalfPolynomial;
  /** Multiplicity including both graph factors and all signed complement sums. */
  readonly multiplicity: CyclotomicHalfPolynomial;
  /** Residual trace with scalar character, frame and point signs. */
  readonly transported: CyclotomicHalfPolynomial;
  readonly contribution: CyclotomicHalfPolynomial;
}

/** Difference in the tensor involution order, for a single rational parabolic product. */
export interface SignedSpinTrace {
  readonly fieldSize: bigint;
  readonly coveringSign: Sign;
  readonly terms: readonly SignedSpinTerm[];
  readonly difference: CyclotomicHalfPolynomial;
  /** Recover the ordered pair given the ordinary value of the same product at this point. */
  constituents(
    ordinary: CyclotomicHalfInput,
  ): readonly [CyclotomicHalfPolynomial, CyclotomicHalfPolynomial];
  /** Signed convolution at an anchor for the same row, using the same involution. */
  column(anchor: SignedSpinTrace): CyclotomicHalfPolynomial;
}
