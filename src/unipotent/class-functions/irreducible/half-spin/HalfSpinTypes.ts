import type {
  PairedSpinBlock,
  PairedSpinCut,
  PairedSpinPrimary,
} from '../paired/PairedSpinTypes.js';
import type { Rational } from '../../../../algebra/Rational.js';
import type { CyclotomicHalfPolynomial as Polynomial } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import type { Bipartition } from '../../../classical/characters/ClassicalSymbols.js';
import type {
  DominoSpinCharacter,
  DominoSpinColumn,
  DominoSpinParameter,
  DominoSpinTerm,
  DominoSpinTwist,
} from '../domino/DominoSpinTypes.js';
import type { QuadraticSpinFlag } from '../elliptic/TriangularTargets.js';
import type { PairedSpinFlag } from '../paired/PairedSpinTypes.js';
import type { Sign, SignedSpinFixed, SignedSpinFree } from '../signed/SignedSpinTypes.js';
import type { FaithfulSpinCharacter } from '../spin/FaithfulSpinCharacter.js';
import type { SpinTrace } from '../spin/SpinTrace.js';
import type {
  StaircaseSpinCharacter,
  StaircaseSpinTrace,
} from '../staircase/StaircaseSpinCharacter.js';
import type { HalfSpinCalibration } from './HalfSpinCalibration.js';

/** Split half-spin quotient of even rank with a marked lift of the dual torus point. */
export interface HalfSpinParameter extends Omit<DominoSpinParameter, 'form' | 'end'> {
  /** Chosen free sides, including optional scalar extensions and cut conventions. */
  readonly blocks: readonly PairedSpinBlock[];
  /** Weight lattice D_n + Z(h + η e₁). Defaults to η = 0. */
  readonly quotient?: 0 | 1;
  /** Orientation of the dual eigenvalue pairs. A negative sign reverses the first coordinate. */
  readonly end: Sign;
  /** +1 uses the ordered logarithm, −1 adds e₁ after orientation, before quotient reduction. */
  readonly dualLift: Sign;
  /** Lift of the staircase reference on the spin image. Defaults to +1. */
  readonly referenceLift?: Sign;
}

/** One scalar on a labelled two-block cycle, in the chosen covering frame. */
export interface HalfSpinScalar {
  /** Index in free, or null for an exchanged pair of sign spaces. */
  readonly primary: number | null;
  /** Phase in turns of the first vector eigenvalue of the cycle. */
  readonly phase: Rational;
}

/** Positive selection on the two c factors, evaluated on the actual quotient torus. */
export interface HalfSpinRefinement {
  /** Permutation cycles π. The corresponding scalars precede the residual scalars. */
  readonly cycles: readonly number[];
  /** θ′ on this nonlifting tuple. */
  readonly theta: Sign;
  /** Mark of the residual dual lift after removing θ′. Absent at an empty residual group. */
  readonly residualLift?: Sign;
}

/** The free part of a position in (34.2), before and after removing its central scalar. */
export interface HalfSpinFreePosition {
  /** Actual scalars in the ambient negative Frobenius frame. The exchanged sign block follows the free primaries. */
  readonly primaries: readonly PairedSpinPrimary[];
  /** Rational positions of d⁻¹y used by the GL or GU trace. */
  readonly rational: readonly PairedSpinPrimary[];
  /** One cycle list per rational position, in the order of primaries. */
  readonly cycles: readonly (readonly number[])[];
}

/** A transported tuple of (21.2) or (29.5), before the external spinor and lift signs. */
export interface HalfSpinPosition {
  /** Split and dual cycles on the distinguished slot in the chosen order. */
  readonly cycles: Bipartition;
  /** Additional return cycles in Section 21, when present. */
  readonly twist?: DominoSpinTwist;
  /** Section 31 positive refinement, when present. */
  readonly refinement?: HalfSpinRefinement;
  /** Additional exchanged primaries in Theorem 34.5. */
  readonly paired?: HalfSpinFreePosition;
  /** Actual scalar positions in cycle order. */
  readonly scalars: readonly HalfSpinScalar[];
  /** Second covering point in Section 21 when both vector signs occur. */
  readonly opposite: boolean;
}

/** A supplied nonlifting class with F(ŝ)=v ŝ in the specified quotient. */
export interface HalfSpinPoint {
  /** Positive space over q². Its conjugate is the negative space. Omit if both are absent. */
  readonly fixed?: Pick<SignedSpinFixed, 'partition' | 'signs'>;
  /** Other reciprocal pairs, with degree and sign under a ↦ −a^q. */
  readonly free: readonly SignedSpinFree[];
  /** Kernel translate relative to the marked semisimple frame. */
  readonly lift: Sign;
  /** Spinor sign of the proper rational vector conjugator. */
  readonly spinor: Sign;
  /** Determinant or Hermitian cut of each additional rational factor of d⁻¹y. */
  cut?(tuple: PairedSpinCut): Sign;
  /** Common transport of the source references if constant throughout the local sum. */
  readonly transport?: Sign;
  /** Transport from the ordered source to the local references, relative to the lifting normalization. */
  transportTuple?(tuple: HalfSpinPosition): Sign;
  /** Proper completion on the triangular q² return, needed for multiple surviving flag models. */
  complete?(flag: QuadraticSpinFlag): Sign;
  /** Transported maximal family for a Section 21 return on the sign spaces. */
  family?(tuple: HalfSpinPosition): Sign;
  /** Proper completion and maximal family of the split two-chain flag of Section 21. */
  completeMaximal?(flag: PairedSpinFlag): { readonly spinor: Sign; readonly family: Sign };
}

/** The surviving ordinary dual lift in the actual quotient lattice. */
export interface HalfSpinSeries {
  /** Half the vector dimension, even and at least four. */
  readonly rank: number;
  /** Odd prime power fixing the rational returns. */
  readonly fieldSize: bigint;
  /** Character on the surviving vector kernel z. */
  readonly coveringSign: Sign;
  /** Index η of the weight lattice X_η. */
  readonly quotient: 0 | 1;
  /** Natural logarithm after choosing the lift, before reduction modulo X_η. */
  readonly logarithm: readonly Rational[];
  /** Uniform row or pair sum with the character of the chosen quotient torus. */
  readonly ordinary: FaithfulSpinCharacter;
}

/** The negating component fails the quotient-lattice test. The ordinary row is irreducible. */
export interface HalfSpinIndividual extends HalfSpinSeries {
  readonly kind: 'individual';
}

type Connected = Parameters<FaithfulSpinCharacter['connectedValue']>;

/** An actual rational mixed column of the quotient or a connected column before fusion. */
export type HalfSpinColumn =
  | Exclude<DominoSpinColumn, string>
  | {
      /** Rational semisimple classes in the marked quotient. */
      readonly semisimple: Connected[0];
      /** Class or zero-based index in semisimple. */
      readonly selected: Connected[1];
      /** Connected rational Green column in the chosen class. */
      readonly unipotent: Connected[2];
      /** Optional bound on the torus orbit intersection. */
      readonly options?: Connected[3];
    };

/** A rational pair with a marked nonlifting difference and a common ordinary column. */
export interface HalfSpinPair<T> extends HalfSpinSeries {
  /** Evaluate the ordered difference on the other coset of the rational Spin image. */
  nonlifting(point: HalfSpinPoint): T;
  /** Evaluate the individual values on the same nonlifting class and mixed quotient column. */
  values(point: HalfSpinPoint, column: HalfSpinColumn): readonly [Polynomial, Polynomial];
}

/** Pure self-opposite staircase pair, ordered by pullback in Section 25. */
export interface HalfSpinStaircase extends HalfSpinPair<StaircaseSpinTrace> {
  readonly kind: 'staircase';
  /** Evaluate a class on the rational image at either of its Spin lifts. */
  readonly lifting: StaircaseSpinCharacter;
  /** The residual finite multiplicity test. Evaluated on first use. */
  readonly calibration: HalfSpinCalibration;
}

/** Two-block pair from Section 21, including free exchanged factors. */
export interface HalfSpinDomino extends HalfSpinPair<SpinTrace<DominoSpinTerm>> {
  readonly kind: 'domino';
  /** Ordered pair on either rational Spin lift of a lifting class. */
  readonly lifting: DominoSpinCharacter;
}

/** Inspect kind for the surviving row or the appropriate signed formula. */
export type HalfSpinCharacter = HalfSpinIndividual | HalfSpinStaircase | HalfSpinDomino;
