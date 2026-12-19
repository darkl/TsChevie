import type { RationalLaurentPolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import type { Rational } from '../../../../algebra/Rational.js';
import type { CyclotomicNumber } from '../../../../algebra/CyclotomicNumber.js';
import type { DeterminantCount } from '../../catalogs/DeterminantCounts.js';
import type { LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
import type { GeneralLinearPrimaryType } from '../../DeligneLusztigTypes.js';
import type { SymbolicElement } from '../../symbolic/SymbolicElementTypes.js';
import type { EigenvalueExpression } from '../../symbolic/ExpressionTypes.js';

/** One full Frobenius orbit of a dual character, with its partition. GU uses inverse Frobenius. */
export interface LinearCharacterFactor {
  /** Length of one dual q-orbit for GL or inverse-q orbit for GU. */
  readonly degree: number;
  /** Unipotent partition on this dual centralizer factor, with its weighted size contributing to n. */
  readonly partition: readonly number[];
  /** Name of the formal cyclic character, whose exponent is supplied at specialization. */
  readonly character: string;
}

/** Green's primary-partition labels for split GL and full unitary GU before dual residues are chosen. */
export interface GeneralLinearJordanCharacter {
  readonly factors: readonly LinearCharacterFactor[];
}

/** One independently marked primary in a supplied rational GL or GU Jordan class.
 * Its partition describes the actual unipotent Jordan blocks on this eigenspace.
 * This class partition is independent of the dual partition in LinearCharacterFactor. */
export interface LinearJordanPrimary extends GeneralLinearPrimaryType {
  readonly element: SymbolicElement;
}

/** Cyclic dual-character coordinate in factor order. GL has modulus q^d-1 and GU has q^d-(-1)^d. */
export interface LinearCharacterCoordinate {
  readonly name: string;
  readonly degree: number;
  readonly modulus: LaurentPolynomial;
}

/** Character conditions kept separately from class existence and eigenvalue constraints. */
export type LinearCharacterCondition =
  | { readonly kind: 'full-frobenius-orbit'; readonly coordinate: number; readonly degree: number }
  | { readonly kind: 'full-unitary-orbit'; readonly coordinate: number; readonly degree: number }
  | { readonly kind: 'distinct-dual-orbits'; readonly left: number; readonly right: number }
  | {
      readonly kind: 'scalar-trivial';
      readonly weights: readonly number[];
      readonly modulus: LaurentPolynomial | DeterminantCount;
    }
  | { readonly kind: 'determinant-stabilizer-trivial' }
  | {
      readonly kind: 'determinant-self-twist';
      readonly order: number;
      readonly permutation: readonly number[];
    };

/** Exact ordinary coefficient with one formal argument per dual determinant character. */
export interface LinearCharacterTerm {
  readonly coefficient: RationalLaurentPolynomial;
  readonly theta: { readonly kind: 'theta'; readonly argument: readonly EigenvalueExpression[] };
}

/** Exact specialization with the class, dual residues and any descent conditions verified. */
export interface SpecializedLinearCharacter {
  readonly fieldSize: bigint;
  readonly value: CyclotomicNumber;
  readonly terms: readonly {
    readonly coefficient: Rational;
    readonly theta: CyclotomicNumber;
    readonly contribution: CyclotomicNumber;
  }[];
}
