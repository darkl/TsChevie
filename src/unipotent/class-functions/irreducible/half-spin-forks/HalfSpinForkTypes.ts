import type { PairedSpinBlock } from '../paired/PairedSpinTypes.js';
import type { CyclotomicHalfPolynomial as Polynomial } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import type { GraphSpinForks } from '../graph/GraphSpinTypes.js';
import type { HalfSpinPair } from '../half-spin/HalfSpinTypes.js';
import type { MixedSpinForks, MixedSpinParameter } from '../mixed/MixedSpinTypes.js';
import type { Sign } from '../signed/SignedSpinTypes.js';
import type { SpinTrace } from '../spin/SpinTrace.js';
import type { HalfSpinBranching, HalfSpinForkWeight } from './HalfSpinBranching.js';

/** Matching orthogonal frames in a square-multiplier half-spin series, normalized to c=1, x=i. */
export interface HalfSpinForkParameter
  extends Pick<MixedSpinParameter, 'calibrationPoint' | 'maximumTerms'> {
  /** Further exchanged factors, using the normalized square multiplier μ=1. */
  readonly blocks?: readonly PairedSpinBlock[];
  /** Common partition ν of the two equal rows on each c factor. The rank of one factor is 2|ν|. */
  readonly partition: readonly number[];
  /** Partition λ on x, of even size. Omit for the pure graph series. */
  readonly exceptional?: readonly number[];
  /** Index η in the weight lattice X_η. Defaults to zero. */
  readonly quotient?: 0 | 1;
  /** Add e₁ to the ordered dual logarithm for −1. */
  readonly dualLift: Sign;
  /** +1 for the multiplicity-one fork, −1 for both simultaneous opposites. Defaults to +1. */
  readonly fork?: Sign;
  /** Choice of extension θ′ on the selected scalar torus, compensated on the residual group. */
  readonly scalarExtension?: Sign;
}

/** One term of the nonlifting difference, with the signed inverse already applied to its weight. */
export interface HalfSpinForkTerm extends HalfSpinForkWeight {
  /** Refined character F_π for the first fork at the specified lift. */
  readonly refined: Polynomial;
  /** Weighted contribution, including the simultaneous fork sign. */
  readonly contribution: Polynomial;
}

/** Ordered extension difference on the nonlifting coset. */
export type HalfSpinForkTrace = SpinTrace<HalfSpinForkTerm>;

/** Common quotient torus, inversion and nonlifting evaluation for either Frobenius action. */
export interface HalfSpinMatching<S extends Sign> extends HalfSpinPair<HalfSpinForkTrace> {
  readonly coveringSign: S;
  /** Chosen simultaneous fork in the actual matching frames. */
  readonly fork: Sign;
  /** Signed triangular factor and its exact inverse. Calculated on demand. */
  readonly branching: HalfSpinBranching;
  /** Surviving nonlifting refinements for this ν. */
  readonly weights: readonly HalfSpinForkWeight[];
}

/** The first lifting pair is stable. The other pair induces a single character vanishing off the image. */
export type HalfSpinForkCharacter = HalfSpinMatching<1> &
  (
    | { readonly kind: 'graph'; readonly lifting: GraphSpinForks }
    | { readonly kind: 'mixed'; readonly lifting: MixedSpinForks }
  );
