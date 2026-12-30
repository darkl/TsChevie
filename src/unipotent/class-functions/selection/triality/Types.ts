import type { EigenvalueExpression } from '../../symbolic/ExpressionTypes.js';
import type { Matrix } from '../../../../algebra/Matrix.js';
import type { SymbolicClassCondition } from '../../symbolic/SymbolicElementTypes.js';
import type {
  OrdinaryChart,
  OrdinaryMatrix,
  OrdinaryPolynomial,
  OrdinaryRationalMatrix,
} from '../Types.js';

/** A based triality datum. Choose 0 for odd fields, 2 for even fields.
 * Named forms may include a further direct torus. A lattice specifies the entire ambient group. */
export type OrdinaryTrialityGroup = {
  readonly kind: 'triality';
  readonly characteristic: 0 | 2;
} & (
  | {
      readonly isogeny: 'adjoint' | 'simply-connected' | 'regular';
      /** Reverse the three-cycle and, in the regular embedding, its central action. */
      readonly orientation?: 'forward' | 'inverse';
      readonly centralFrobenius?: Matrix;
    }
  | {
      readonly isogeny: 'lattice';
      readonly simpleRoots: Matrix;
      readonly simpleCoroots: Matrix;
      /** Finite part acting on cocharacter columns. */
      readonly frobenius: Matrix;
    }
);

/** Integral coordinates for the independent connected centre. Rows of basis are ambient cocharacters. */
export interface OrdinaryTrialityCentre {
  readonly basis: OrdinaryRationalMatrix;
  readonly frobenius: OrdinaryRationalMatrix;
  readonly relations: OrdinaryMatrix;
  readonly order: OrdinaryPolynomial;
  /** Pair the weight and class digits by the inverse Frobenius pencil. */
  readonly theta: OrdinaryChart;
}

/** Reduced torus parameters. Cyclic coordinates are taken up to inversion.
 * Regular lattice digits are columns modulo relations, with chart acting on the left. */
export type OrdinaryTrialityOrbit =
  | { readonly kind: 'fixed' }
  | {
      readonly kind: 'cyclic';
      readonly modulus: OrdinaryPolynomial;
      readonly inverse: true;
      readonly excludeSelfInverse: true;
      /** Omit multiples of this step as well. */
      readonly excludedStep?: OrdinaryPolynomial;
    }
  | {
      readonly kind: 'regular';
      readonly frobenius: OrdinaryRationalMatrix;
      readonly relations: OrdinaryMatrix;
      readonly chart: OrdinaryChart;
      /** Positive roots (dual side, coroots) which must be nonintegral on the torus point. */
      readonly exclusions: OrdinaryRationalMatrix;
      readonly normalizerOrder: number;
      readonly trivialStabilizer: true;
      readonly twist: readonly number[];
    };

/** The derived and central parameters vary independently on rational points. */
export interface OrdinaryTrialityDomain {
  readonly kind: 'triality';
  /** On the class side, simple nodes in the derived pinning, and
   * fundamental-weight values before the indicated Weyl twist. */
  readonly pinning?: {
    readonly phi: readonly number[];
    readonly coordinates: readonly EigenvalueExpression[];
  };
  readonly orbit: OrdinaryTrialityOrbit;
  readonly central: OrdinaryTrialityCentre;
  readonly conditions: readonly SymbolicClassCondition[];
}

/** Generic triality family and local index in the native order. On the exceptional pair
 * the square distinguishes the two rational planes independently of the torus generators. */
export interface OrdinaryTrialityMark {
  readonly kind: 'triality';
  readonly family: number;
  readonly index: number;
  readonly square?: {
    readonly plane: 'split' | 'nonsplit';
    readonly centralizerOrder: OrdinaryPolynomial;
  };
}
