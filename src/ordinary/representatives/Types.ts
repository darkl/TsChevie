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

/** A simple rational matrix in the stated field basis. All matrices act on columns. */
export interface OrdinaryMatrixRepresentative {
  readonly kind: 'matrix';
  readonly field: OrdinaryMatrixField;
  readonly point: OrdinaryFamilyPoint;
  readonly matrix: Matrix;
  readonly semisimple: Matrix;
  readonly unipotent: Matrix;
  readonly determinant: number;
  readonly gram?: Matrix;
  readonly primary: readonly OrdinaryPrimaryBlock[];
  readonly lift?: OrdinaryRepresentativeLift;
}
