import type { TrialityInvolutionClass } from './involution/TrialityInvolutionClass.js';
import type { TrialityJordanClass } from './TrialityJordanClass.js';
import type { Matrix } from '../../../../algebra/Matrix.js';
import type { LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
import type { RootDatumSubcoset } from '../../../../rootdata/RootDatumSubcoset.js';
import type { SymbolicElement } from '../../symbolic/SymbolicElementTypes.js';
import type { SpecializedDeligneLusztigExpression } from '../../symbolic/ExpressionTypes.js';

/** Regular toral series [14,0] in Deriziotis–Michler's triality convention. */
export interface TrialityToralCharacter {
  readonly family: 'phi12';
  /** Formal character identifier; its one integral exponent is supplied only at specialization. */
  readonly name: string;
  /** Optional owned Phi12 torus, retaining its full original character lattice and wF. */
  readonly torus?: RootDatumSubcoset;
  /** Optional primitive cyclic weight in the original X basis; changing it changes the marking. */
  readonly cyclicWeight?: readonly number[];
}

/** Supplied class strata currently accepted by the triality toral family. */
export type TrialityToralClass =
  | TrialityJordanClass
  | TrialityInvolutionClass
  | {
      readonly kind: 'unipotent';
      /** 0 means any odd characteristic; a prime selects that characteristic exactly. */
      readonly characteristic: number;
      /** Native rational Green-column label; equal-valued labels are retained separately. */
      readonly label: string;
    }
  | {
      readonly kind: 'phi12';
      /** Nonidentity element of order dividing Phi12(q), in F_(q^12), with q still formal. */
      readonly element: SymbolicElement;
    }
  | {
      readonly kind: 'regular-semisimple';
      /** Any direct root-free subspets of the same triality owner. */
      readonly torus: RootDatumSubcoset;
      /** Torus coordinates in the original integral X basis, not in a natural vector frame. */
      readonly coordinates: readonly SymbolicElement[];
    };

/** The regular-character condition is separate from every class-existence predicate. */
export interface TrialityToralCharacterCondition {
  readonly kind: 'nontrivial';
  readonly coordinate: 0;
  readonly modulus: LaurentPolynomial;
}

/** Exact specialized ordinary value, retaining the four individual character contributions. */
export interface SpecializedTrialityToralCharacter
  extends Pick<SpecializedDeligneLusztigExpression, 'fieldSize' | 'value' | 'terms'> {}

/** Positive integral cyclic presentation used internally by the supplied torus chart. */
export interface TrialityCyclicLattice {
  readonly weight: readonly number[];
  /** Rows lambda, lambda F^-1, ..., lambda F^-3. */
  readonly basis: Matrix;
  readonly inverseBasis: Matrix;
}

/** Supplied mixed classes retain the exact embedded centralizer and their declared rational origin. */
export type TrialitySuppliedJordanClass = TrialityJordanClass | TrialityInvolutionClass;
