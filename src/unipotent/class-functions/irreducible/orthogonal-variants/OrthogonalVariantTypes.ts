import type { Matrix, RationalMatrix } from '../../../../algebra/Matrix.js';
import type { RootDatum } from '../../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import type { SymbolicElement } from '../../symbolic/SymbolicElementTypes.js';
import type { EvenOrthogonalCharacteristicTwoCharacter } from '../../catalogs/orthogonal/CharacteristicTwoTypes.js';
import type {
  OddOrthogonalPolarCharacter,
  OddOrthogonalPolarParameter,
} from './PolarOrthogonalTypes.js';
import type {
  OrthogonalJordanCharacter,
  OrthogonalValueParameter,
} from '../orthogonal/OrthogonalCharacterTypes.js';

/** Odd-dimensional O or GO, specified by its underlying special orthogonal vector datum. */
export interface OddOrthogonalScalarExtension {
  readonly kind: 'o' | 'go';
  /** Split SO_(2n+1), with the identity full Frobenius. */
  readonly specialOrthogonal: RootDatum | RootDatumCoset;
}

/** Connected orthogonal isogeny forms, or the explicit odd-dimensional scalar extension. */
export type OrthogonalVariantInput = RootDatum | RootDatumCoset | OddOrthogonalScalarExtension;

/** SO labels transported along the root frame in the returned certificate. */
export type OrthogonalSourceCharacter =
  | OrthogonalJordanCharacter
  | EvenOrthogonalCharacteristicTwoCharacter
  | OddOrthogonalPolarCharacter;

/** Individual SO rational labels, including polar-quotient marks in characteristic two. */
export type OrthogonalSourceParameter = OrthogonalValueParameter | OddOrthogonalPolarParameter;

/** One SO row and the independent characters of the finite scalar factors. */
export interface OrthogonalVariantCharacter {
  readonly orthogonal: OrthogonalSourceCharacter;
  /** O in odd characteristic only. The value on -I, default +1. */
  readonly centralSign?: 1 | -1;
  /**
   * GO, or the connected center at even q. One named character of F_q^*
   * per scalar, appended after the SO determinant coordinates.
   */
  readonly scalarCharacters?: readonly string[];
}

/** A supplied class expressed in the certified scalar-times-SO decomposition. */
export interface OrthogonalVariantParameter {
  readonly orthogonal: OrthogonalSourceParameter;
  /**
   * Base-field nonzero scalars. O and GO use the actual scalar c in g=c*h.
   * Connected even-field forms use the displayed central-cocharacter basis.
   * Supply exactly one per scalar factor, including when its character is trivial.
   */
  readonly scalars?: readonly SymbolicElement[];
}

/** Exact root and central-torus transport used for the finite-group identification. */
export interface OrthogonalVariantTransport {
  readonly kind: 'odd-scalar-extension' | 'characteristic-two-isogeny';
  /** Input simple-root indices, in the SO source's simple-root order. */
  readonly rootOrder: readonly number[];
  /** SO character rows pulled back rationally to the original ambient lattice. */
  readonly rootPullback: RationalMatrix;
  /** Primitive cocharacters of the connected center. Each indexes one supplied scalar. */
  readonly centralCocharacters: Matrix;
}
