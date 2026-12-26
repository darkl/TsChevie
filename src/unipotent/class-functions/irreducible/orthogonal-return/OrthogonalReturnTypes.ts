import type { SpinCentralCharacter } from '../spin-central/SpinCentre.js';
import type { Rational } from '../../../../algebra/Rational.js';
import type { PairedSpinBlock } from '../paired/PairedSpinTypes.js';
import type { CyclotomicNumber } from '../../../../algebra/CyclotomicNumber.js';
import type { CyclotomicHalfPolynomial as Polynomial } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import type {
  Bipartition,
  ClassicalSymbol,
  SymbolRows,
} from '../../../classical/characters/ClassicalSymbols.js';
import type { MixedSpinPoint, MixedSpinTrace, MixedSpinWord } from '../mixed/MixedSpinTypes.js';
import type { Sign } from '../signed/SignedSpinTypes.js';
import type { GraphSpinValues } from '../graph/GraphSpinTypes.js';

/** Nonsquare multiplier in D. Divide by a square root of μ to normalize the two spectra to ±1 and ±i. */
export interface OrthogonalReturnParameter {
  /** Symbol over q². At defect zero the input row order selects the first pair. */
  readonly symbol: SymbolRows;
  /** Partition λ on the order-four slot. Omit at a=0. */
  readonly exceptional?: readonly number[];
  /** Nonsquare multiplier in turns, default 1/(q−1). Free block phases use this lift. */
  readonly multiplier?: Rational;
  /** Additional matched four-sets in Levi order, before the residual c and x words. */
  readonly blocks?: readonly PairedSpinBlock[];
  /** Sign of the frame exchange on the first zero coordinate. Defaults to +1. */
  readonly orientation?: Sign;
  /** Volume V=h+ηe₁ in natural cocharacters, h=(1/2,…,1/2). Defaults to η=0. */
  readonly volume?: 0 | 1;
  /** Cocycle index j of the similitude h in (32.2), before the scalar in H.
   * Use signedSpinDiagonalCocycle or the ordered return's diagonalCocycle
   * with an actual marked pullback if the construction does not give j. */
  readonly diagonalCocycle?: 0 | 1;
  /** Limit on signed words, torus terms and local intersections. Defaults to 100000. */
  readonly maximumTerms?: number;
}

/** A marked spin class. In positive defect the second reference is the h-translate of the first. */
export interface OrthogonalReturnPoint extends MixedSpinPoint {
  /** Kernel mark after pullback by h. Defaults to the lift in the transported reference. */
  readonly conjugateLift?: Sign;
}

export type Pair = readonly [Polynomial, Polynomial];

/** Both ordered spinor differences for an unequal symbol, using H of (32.2). */
export interface OrthogonalReturnTrace {
  /** First ordered difference of (32.5). */
  readonly first: MixedSpinTrace;
  /** Second difference, obtained by H. */
  readonly second: MixedSpinTrace;
  /** Δ and HΔ, in the order of the two pairs. */
  readonly differences: Pair;
  /** HΔ and H²Δ. The latter is −Δ for a cyclic component group of order four. */
  readonly diagonal: Pair;
  /** Recover the four values from the two complete ordinary sums in this same order. */
  constituents(sums: Pair): GraphSpinValues;
}

/** Common data of the signed return in a fixed central sector. */
export interface ReturnSeries {
  readonly fieldSize: bigint;
  /** Vector dimension 4r+2a. */
  readonly dimension: number;
  /** Rank r of the orthogonal group over the quadratic field. */
  readonly rank: number;
  /** Witt form of the ambient rational group. */
  readonly form: 'split' | 'nonsplit';
  /** Witt sign of the orthogonal return. */
  readonly delta: Sign;
  readonly coveringSign: -1;
  /** η for the volume h+ηe₁. */
  readonly volume: 0 | 1;
  /** Central eligibility and the permutations fixed by the supplied marking. */
  readonly centre: SpinCentralCharacter;
  /** Actual value on V, with square (−1)^a. */
  readonly beta: CyclotomicNumber;
  readonly symbol: ClassicalSymbol;
  /** Orthogonal bipartition before any interchange of equal-length rows. */
  readonly ordered: Bipartition;
  /** Staircase height at the second slot. */
  readonly core: number;
  /** Ordered two-runner quotient at the second slot. */
  readonly quotient: Bipartition;
  /** Signed coefficients in (32.5), including both regular comparison signs. */
  readonly weights: readonly MixedSpinWord[];
}
