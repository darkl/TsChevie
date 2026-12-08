import type { LaurentPolynomial } from '../../../algebra/LaurentPolynomial.js';
import type { Word } from '../../../coxeter/Coxeter.js';
import type { RootDatumCoset } from '../../RootDatumCoset.js';
import type { SemisimpleComponent } from '../geometric/SemisimpleTypes.js';

/** Resource limits and an optional explicit choice of Frobenius transporter. */
export interface RationalSemisimpleOptions {
  /** Maximum finite alcove or component candidates; defaults to 100,000. */
  readonly maximumCandidates?: number;
  /** Ambient zero-based word sending qF(s) to s; omission computes one through alcoves. */
  readonly transporter?: Word;
}

/** One rational conjugacy class inside a specified stable geometric semisimple orbit. */
export interface RationalSemisimpleClass {
  /** Zero-based position in the shortlex ordering of component representatives. */
  readonly index: number;
  /** JSON word of the component representative, relative to the chosen base transporter. */
  readonly label: string;
  /** Representative's index in the geometric centralizer's component complement. */
  readonly componentIndex: number;
  /** All component indices in this F-twisted conjugacy class, in ambient-word shortlex order. */
  readonly members: readonly number[];
  /** Component cocycle with its full ambient word, root permutation and character matrix. */
  readonly representative: SemisimpleComponent;
  /** Connected centralizer with the full unscaled aF action on the original ambient lattice. */
  readonly connectedFrobenius: RootDatumCoset;
  /** Fixed-component order |C_A(aF)|; the component group is abelian. */
  readonly componentCentralizerOrder: bigint;
  /** Formal order of the connected Frobenius form; a different q may change the orbit's splitting. */
  readonly connectedOrderPolynomial: LaurentPolynomial;
  /** Connected order polynomial multiplied by the fixed-component order. */
  readonly centralizerOrderPolynomial: LaurentPolynomial;
  /** Connected centralizer order at the specified field size. */
  readonly connectedOrder: bigint;
  /** Full centralizer order at the specified field size, including fixed components. */
  readonly centralizerOrder: bigint;
}
