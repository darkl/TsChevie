import type { LaurentPolynomial } from '../../algebra/LaurentPolynomial.js';
import type { RationalLaurentPolynomial } from '../../algebra/RationalLaurentPolynomial.js';
import type { RootDatum } from '../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../rootdata/RootDatumCoset.js';

/** One nonzero irreducible primary factor in a GL conjugacy class. */
export interface GeneralLinearPrimaryType {
  /** Degree of its irreducible polynomial over F_q; positive. */
  readonly degree: number;
  /** Positive Jordan block sizes over F_(q^degree). Input order is normalized. */
  readonly partition: readonly number[];
}

/**
 * Rational Jordan type of a GL_n class: sum(degree * sum(partition)) = n.
 * Entries represent distinct irreducible polynomials, even when identical pairs
 * repeat. R_T(1) depends on these pairs rather than on the polynomial coefficients.
 */
export type GeneralLinearClassType = readonly GeneralLinearPrimaryType[];

/** A group of actual conjugacy classes with the same rational Jordan type. */
export interface GeneralLinearClassInfo {
  /** Canonical degree/partition label; each block denotes a distinct polynomial. */
  readonly name: string;
  /** Immutable canonical primary parameters. */
  readonly parameter: GeneralLinearClassType;
  /** Order of the centralizer of one representative, as a polynomial in q. */
  readonly centralizerOrder: LaurentPolynomial;
  /** Size of each actual conjugacy class of this type. */
  readonly classSize: LaurentPolynomial;
  /** Number of actual classes of this type; rational coefficients evaluate to nonnegative integers. */
  readonly classMultiplicity: RationalLaurentPolynomial;
}

/** Realizable primary type and its exact finite-field cardinalities. */
export interface NumericGeneralLinearClassInfo {
  readonly name: string;
  readonly parameter: GeneralLinearClassType;
  readonly centralizerOrder: bigint;
  readonly classSize: bigint;
  readonly classMultiplicity: bigint;
}

/** Exact R_T^GL_n(1) on all classes at one finite field, grouped by rational Jordan type. */
export interface NumericDeligneLusztigCharacter {
  readonly group: RootDatum;
  readonly coset?: RootDatumCoset;
  readonly fieldSize: bigint;
  readonly characteristic: number;
  readonly frobeniusPower: number;
  readonly degree: bigint;
  readonly torusPartition: readonly number[];
  /** Complete list of realizable types; multiplicities retain every actual class. */
  readonly classTypes: readonly NumericGeneralLinearClassInfo[];
  /** Values parallel to classTypes; each value applies to all classes in that type. */
  readonly values: readonly bigint[];
  /** Evaluate on a realizable type. @throws RangeError for an absent type or incorrect dimension. */
  value(parameter: GeneralLinearClassType): bigint;
}
