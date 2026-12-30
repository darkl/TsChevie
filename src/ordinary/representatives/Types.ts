import type {
  OrdinaryFamilyPoint,
  OrdinaryParameterValues,
  OrdinaryPoint,
  OrdinaryTypeAMark,
} from '../index.js';
import type { OrdinaryMatrixField } from './Field.js';
import type { Matrix } from './Matrix.js';

/** Choose a point by exactly one of these methods. Omit the request for the first canonical point. */
export type OrdinaryRepresentativeRequest =
  | { readonly point: OrdinaryPoint }
  | { readonly key: string }
  | { readonly parameters: OrdinaryParameterValues };

/** One signed orbit of a class lift, in compatible multiplicative turns. */
export interface OrdinaryPrimaryBlock {
  /** On a reciprocal pair this is the return sign of the trace orbit.
   * Fixed eigenvalues have no return sign here. */
  readonly sign?: 1 | -1;
  readonly degree: number;
  readonly partition: readonly number[];
  readonly turn: string;
}

/** A rational type A quotient point is [t,xi^-1 g]. The matrix is g,
 * scalar is the turn of xi and torus lists the turns of t. */
export type OrdinaryRepresentativeLift = Extract<
  OrdinaryTypeAMark,
  { kind: 'determinant-class' }
> & {
  readonly scalar: string;
  readonly torus: readonly string[];
  readonly kernelOrder: number;
};

/** An even product of nonsingular vectors, multiplied by a field
 * scalar. The square of v is v^t gram v. The vector rows occur in
 * product order, with the rightmost reflection acting first. */
export interface OrdinaryCliffordLift {
  readonly vectors: Matrix;
  readonly scalar: number;
  readonly norm: number;
  readonly nonsplit: boolean;
  /** Index of the volume killed by the half-spin representation. */
  readonly volumeIndex?: 0 | 1;
  /** Quotient of Spin represented by this lift, or GSpin itself. */
  readonly target: 'spin' | 'omega' | 'pomega' | 'gspin' | 'half-spin-image' | 'half-spin';
}

/** A simple rational matrix in the stated field basis. All matrices act on columns. */
export interface OrdinaryMatrixRepresentative {
  readonly kind: 'matrix';
  readonly field: OrdinaryMatrixField;
  readonly point: OrdinaryFamilyPoint;
  readonly matrix: Matrix;
  readonly semisimple: Matrix;
  readonly unipotent: Matrix;
  readonly determinant: number;
  /** Similitude factor, as an element of the entry field. */
  readonly multiplier?: number;
  /** The matrix is a lift through the indicated rational scalar kernel. */
  readonly quotient?: { readonly kernel: 'sign' | 'scalars'; readonly stabilizer: 1 | 2 };
  /** In characteristic-two orthogonal models this is the polar form. */
  readonly gram?: Matrix;
  /** Upper triangular Q with value x^T Q x, including the radical line. */
  readonly quadratic?: Matrix;
  readonly primary: readonly OrdinaryPrimaryBlock[];
  /** Coordinate turns and leading coordinate of each ambient weight orbit. */
  readonly torus?: {
    readonly turns: readonly string[];
    readonly orbits: readonly { readonly slot: number; readonly degree: number }[];
  };
  /** Natural model in fundamental weight coordinates. The word lists zero-based
   * simple roots for the positive root elements x_i(1), in product order. */
  readonly natural?: {
    readonly model: 'G2' | 'F4';
    readonly weights: Matrix;
    readonly word: readonly number[];
    /** Parameters of the whole Steinberg product x_i(a_i)n_i in
     * increasing node order when the matrix is in this chart. */
    readonly steinberg?: readonly number[];
    /** Power of the Steinberg product giving the actual representative. */
    readonly exponent?: string;
  };
  /** In a direct product the orthogonal operator acts on the vector
   * factor. This additional faithful matrix gives the central factor
   * over the same field. Both matrices are required for the group element. */
  readonly centralFactor?: {
    readonly field: OrdinaryMatrixField;
    readonly matrix: Matrix;
    readonly turns: readonly string[];
    readonly orbits: readonly { readonly slot: number; readonly degree: number }[];
  };
  /** For odd-field Spin forms, matrix is the natural vector projection
   * of this Clifford representative in the covering group. */
  readonly clifford?: OrdinaryCliffordLift;
  /** Natural triality module on the first fork, with zero-based
   * simple-root elements in product order over the cubic field. */
  readonly triality?: {
    readonly phi: readonly number[];
    readonly turns: readonly string[];
    readonly word: readonly {
      readonly node: number;
      readonly negative: boolean;
      readonly parameter: number;
    }[];
  };
  readonly lift?: OrdinaryRepresentativeLift;
}
