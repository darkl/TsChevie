import type { CyclotomicNumber } from '../../../../algebra/CyclotomicNumber.js';
import type { CyclotomicHalfPolynomial as Polynomial } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import type { Rational } from '../../../../algebra/Rational.js';
import type {
  Bipartition,
  ClassicalSymbol,
  SymbolRows,
} from '../../../classical/characters/ClassicalSymbols.js';
import type { EvenOrthogonalConnectedLabels } from '../../catalogs/orthogonal/EvenOrthogonalJordanTypes.js';
import type { QuadraticSpinFlag } from '../elliptic/TriangularTargets.js';
import type { GraphSpinTrace, GraphSpinValues } from '../graph/GraphSpinTypes.js';
import type {
  PairedSpinBlock,
  PairedSpinCut,
  PairedSpinFlag,
  PairedSpinPrimary,
  PairedSpinTransport,
} from '../paired/PairedSpinTypes.js';
import type { Sign, SignedSpinClass, SignedSpinFixed } from '../signed/SignedSpinTypes.js';
import type { SpinTrace } from '../spin/SpinTrace.js';

/** Two exceptional slots of Section 30, with optional exchanged four-sets. */
export interface MixedSpinParameter {
  /** Common symbol U on the c²=μ spaces. Odd defect selects B and even defect selects D. */
  readonly symbol: SymbolRows;
  /** Phase of the rational multiplier in turns. Use a square in D. */
  readonly multiplier: Rational;
  /** A chosen x with x²=−μ and partition λ. Omit if this slot is absent. */
  readonly exceptional?: Pick<PairedSpinBlock, 'phase' | 'partition'>;
  /** Further nonexceptional exchanged orbits in Levi order. */
  readonly blocks?: readonly PairedSpinBlock[];
  /** Relative orientation of the c frames. The full pairing also includes x. */
  readonly matching?: Sign;
  /** Expansion and intersection budget. Defaults to 100000. */
  readonly maximumTerms?: number;
  /** Native SO columns and frame marks on the test subgroup for later exterior primitives. */
  calibrationPoint?(request: MixedSpinTest): MixedSpinTestMarks;
}

/** One signed monomial in (30.5), before class evaluation. */
export interface MixedSpinWord {
  /** Starting index d and, for D, its initial Witt sign. */
  readonly index: number;
  readonly seedSign: Sign;
  /** Quadratic-scalar and trivial-scalar cycle types respectively. */
  readonly c: Bipartition;
  readonly x: Bipartition;
  /** The normalized matrix element divided by z_c z_x. */
  readonly coefficient: CyclotomicNumber;
}

/** One scalar assignment and its common frame in the target centralizer. */
export interface MixedSpinPosition<Primary = PairedSpinPrimary> extends MixedSpinWord {
  /** Block order is additional returns, c cycles, then x cycles. */
  readonly primaries: readonly Primary[];
  /** Corresponding cycle partitions of the compressed type A rows. */
  readonly sourceCycles: readonly (readonly number[])[];
  /** Eigenvalue carrying the larger triangular seed. */
  readonly large: Sign;
  /** The second central lift when the initial semisimple position is central. */
  readonly opposite: boolean;
  /** The chosen end of an empty D vacuum, when applicable. */
  readonly end?: Sign;
}

/** Marked class for both signs of the Spin covering. */
export interface MixedSpinPoint
  extends Pick<SignedSpinClass, 'primary' | 'orientation' | 'spinor'> {
  /** Actual covering lift relative to the marked half determinant. */
  readonly lift: Sign;
  /** Proper spinor comparison after pullback by the nonsquare similitude in D. */
  readonly conjugateSpinor?: Sign;
  /** Common sign when all the regular tuples have the same comparison. */
  readonly transport?: Sign;
  /** Transport in the joint separating Levi, including the end families on empty seeds. */
  transportTuple?(tuple: MixedSpinPosition): PairedSpinTransport;
  /** Proper flag completion on a nonempty triangular space. */
  complete?(flag: QuadraticSpinFlag): Sign;
  /** Proper completion on an empty seed enlarged by two-blocks. */
  completeVacuum?(flag: PairedSpinFlag): { readonly spinor: Sign; readonly family: Sign };
  /** Determinant or Hermitian cut on each additional exchanged return. */
  cut?(tuple: PairedSpinCut): Sign;
}

/** An element bu of the testing group (30.6). Chain identities survive repeated lengths. */
export interface MixedSpinTest {
  readonly index: number;
  readonly seedSign: Sign;
  /** The large seed followed by the small seed, both in descending length order. */
  readonly lengths: readonly number[];
  /** The actual signs of b in chain order. */
  readonly eigenvalues: readonly Sign[];
  /** The two resulting vector primaries, omitting an empty eigenspace. */
  readonly primary: readonly SignedSpinFixed[];
  /** True at a translate of the starting point, where the signed mark is prescribed. */
  readonly starting: boolean;
}

/** The native SO labels for bu and the comparisons needed by any lower line at bu. */
export interface MixedSpinTestMarks
  extends Partial<Omit<MixedSpinPoint, 'primary' | 'orientation' | 'lift'>> {
  readonly column: EvenOrthogonalConnectedLabels;
}

/** One summand of (30.5), including the actual scalar and lift comparison. */
export interface MixedSpinTerm extends MixedSpinWord {
  readonly induction: Polynomial;
  readonly contribution: Polynomial;
}

/** One ordered pair on the spinor kernel with retained signed words. */
export type MixedSpinTrace = SpinTrace<MixedSpinTerm>;
/** Both ordered differences in even dimension. */
export type MixedSpinGraphTrace = GraphSpinTrace<MixedSpinTerm>;

interface Common {
  readonly fieldSize: bigint;
  readonly dimension: number;
  /** Rank of one c factor, before adding other returns. */
  readonly rank: number;
  readonly symbol: ClassicalSymbol;
  /** Height of the triangular core and its two-runner quotient. */
  readonly core: number;
  readonly quotient: Bipartition;
  readonly coveringSign: Sign;
  /** All nonzero matrix elements of the two signed cycle expansions. */
  readonly weights: readonly MixedSpinWord[];
  /** Evaluate just the single difference in B or reflection-even trace in D. */
  even(point: MixedSpinPoint): MixedSpinTrace;
}

/** One symplectic pair in B. The ordinary value is the sum in the same covering lift. */
export interface MixedSpinPair extends Common {
  readonly kind: 'spinor';
  /** Ordered difference E. */
  trace(point: MixedSpinPoint): MixedSpinTrace;
  /** Full ordinary value with the specified native SO columns. */
  sum(point: MixedSpinPoint, column: EvenOrthogonalConnectedLabels): Polynomial;
  /** Half sum and half difference in this order. */
  values(
    point: MixedSpinPoint,
    column: EvenOrthogonalConnectedLabels,
  ): readonly [Polynomial, Polynomial];
}

interface Even extends Common {
  readonly coveringSign: 1;
  readonly form: 'split' | 'nonsplit';
  /** Common dual Witt sign. */
  readonly delta: Sign;
  /** Character at vector −I, including the order-four orbit. */
  readonly centralSign: Sign;
  /** Both differences, with the signed component sum for nondegenerate labels. */
  trace(point: MixedSpinPoint): MixedSpinGraphTrace;
  /** Both ordinary SO values in the order of the differences. */
  sums(
    point: MixedSpinPoint,
    column: EvenOrthogonalConnectedLabels,
  ): readonly [Polynomial, Polynomial];
  /** The four values by SO row, plus first in each pair. */
  values(point: MixedSpinPoint, column: EvenOrthogonalConnectedLabels): GraphSpinValues;
}

/** Two graph-fixed SO rows in the reflection order. */
export interface MixedSpinOrdered extends Even {
  readonly kind: 'ordered';
  readonly sigma: readonly [1, -1];
  /** True for cyclic component of order four. The Fourier sum then uses +i on the pullback. */
  readonly cyclic: boolean;
}

/** Matching and opposite orthogonal forks. */
export interface MixedSpinForks extends Even {
  readonly kind: 'forks';
  /** Component pairing on the entire marked point, including the order-four inversion. */
  readonly matchingSign: Sign;
}

/** All ordered spinor pairs in the two-slot domain of Theorem 30. */
export type MixedSpinCharacter = MixedSpinPair | MixedSpinOrdered | MixedSpinForks;
