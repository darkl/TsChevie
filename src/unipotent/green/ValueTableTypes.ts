import type { Cyclotomic3 } from '../../algebra/Cyclotomic3.js';
import {
  CyclotomicHalfPolynomial,
  type CyclotomicRadicalValue,
} from '../../algebra/CyclotomicHalfPolynomial.js';
import { CyclotomicLaurentPolynomial } from '../../algebra/CyclotomicLaurentPolynomial.js';
import { type Matrix } from '../../algebra/Matrix.js';
import type { QuadraticNumber } from '../../algebra/QuadraticNumber.js';
import type { ValuePolynomial } from '../../algebra/RationalLaurentPolynomial.js';
import { SquareRootLaurentPolynomial } from '../../algebra/SquareRootLaurentPolynomial.js';
import { Coxeter } from '../../coxeter/Coxeter.js';
import { ReeFrobenius } from '../../rootdata/ReeFrobenius.js';
import { RootDatum } from '../../rootdata/RootDatum.js';
import { RootDatumCoset } from '../../rootdata/RootDatumCoset.js';
import { RootDatumProduct } from '../../rootdata/RootDatumProduct.js';
import type { ValueRowParameters } from '../UnipotentFamily.js';
import type { UnipotentClasses } from './UnipotentClasses.js';

/**
 * A root datum, supported Frobenius coset or Ree isogeny, Coxeter group datum, or fixed-characteristic classes.
 */
export type ValueInput =
  | RootDatum
  | RootDatumCoset
  | ReeFrobenius
  | RootDatumProduct
  | Coxeter
  | UnipotentClasses;

/**
 * Options for a symbolic table; select central-character branches and G2 residues before specialization.
 */
export interface ValueTableOptions {
  /**
   * Representative prime power Q selecting a split/unitary type A or odd Spin D central-character branch.
   * The variable q stays formal; omission uses the generic Q=1 branch.
   */
  readonly fieldSize?: number | bigint;
  /** Retain the existing rational scalar contract; exact:true selects cyclotomic half-powers. */
  readonly exact?: false;
  /** Retain the rational polynomial and bigint scalar types of the default entry points. */
  readonly squareRoots?: false;
  /** Fix the symbolic G2 field-size residue in characteristic 2 or p > 3; the default is 1. */
  readonly qMod3?: 1 | 2;
}

/** Request exact half-integral q powers for generalized Green tables, including odd-characteristic Sp. */
export interface SquareRootValueTableOptions {
  /** Representative prime power selecting the central-character branch while q stays formal; omission uses generic Q=1. */
  readonly fieldSize?: number | bigint;
  /** Use exact:true instead when coefficients require a cyclotomic field. */
  readonly exact?: false;
  /** Store values as polynomials in v=sqrt(q), with exact quadratic specialization. */
  readonly squareRoots: true;
  /** Select a symbolic G2 residue branch when lifting rational G2 tables. */
  readonly qMod3?: 1 | 2;
}

/** Request arbitrary cyclotomic coefficients and half-integral q powers for Green or actual-value tables. */
export interface ExactValueTableOptions {
  /** Retain exact roots of unity and sqrt(q) terms. */
  readonly exact: true;
  /** This scalar mode includes square roots; use one scalar option at a time. */
  readonly squareRoots?: false;
  /** Representative prime power selecting a split/unitary type A or odd Spin D central-character branch; q remains formal and omission uses generic Q=1. */
  readonly fieldSize?: number | bigint;
  /** Select a G2 residue branch when lifting existing G2 tables. */
  readonly qMod3?: 1 | 2;
}

/**
 * Shared row and column metadata, in the same order as the scalar matrix.
 */
export interface ValueTableLabels extends ValueRowParameters {
  /** Representative prime power selecting a symbolic central-character branch; specialization must preserve that branch. */
  readonly fieldBranch?: bigint;
  readonly kind: 'green' | 'unipotent';
  /** The selected G2 residue branch in characteristic 2 or p > 3; absent otherwise. */
  readonly qMod3?: 1 | 2;
  /** Geometric class record, preserving the input isogeny; field-selected columns are listed in classes. */
  readonly uc: UnipotentClasses;
  /**
   * Green: Weyl-class labels, followed by nonprincipal Springer rows where present.
   * Unipotent values: unipotent-character labels.
   */
  readonly rowNames: readonly string[];
  /**
   * Rational unipotent-class labels, including component-group class or split-constituent suffixes.
   */
  readonly columnNames: readonly string[];
  /**
   * Partition parameters for type A rows; empty when symbols or signed cycles are used instead.
   */
  readonly rowPartitions: Matrix;
  /**
   * Jordan partition of each rational class in classical types; empty for named exceptional classes.
   */
  readonly columnPartitions: Matrix;
  /**
   * Zero-based [geometric class, component representative] pairs; twisted forms use F-twisted classes.
   * Certified factor cycles use the return-provider norm basis, whose size is
   * rationalComponentBasisSize on the full geometric class. Springer character
   * indices continue to use the full geometric product component basis.
   * Ree component indices enumerate the coset classes in componentFrobenius.twistedClassNames.
   * Spin D retains indices in the full geometric component, so a field branch can select 0 and 2.
   */
  readonly classes: readonly (readonly [geometricClass: number, componentRepresentative: number])[];
}

/**
 * An exact integer matrix at q=p^f, together with rational class sizes and labels.
 * scalar[row][column] and cardClass[column] use the displayed row and column orders.
 * Input sizes are prime powers of safe-integer characteristic. Use bigint for large sizes.
 * Output values and class sizes have unrestricted bigint precision.
 */
export interface NumericValueTable extends ValueTableLabels {
  readonly scalar: readonly (readonly bigint[])[];
  readonly cardClass: readonly bigint[];
  /**
   * The prime power q used for specialization, stored exactly as bigint.
   */
  readonly fieldSize: bigint;
  readonly characteristic: number;
  /**
   * The exponent f in q=p^f; this does not denote a diagram twist.
   */
  readonly frobeniusPower: number;
}

/**
 * A matrix of exact rational Laurent polynomials in the formal field size q.
 * Integer-coefficient entries retain LaurentPolynomial; denominators use RationalLaurentPolynomial.
 */
export interface SymbolicValueTable extends ValueTableLabels {
  readonly scalar: readonly (readonly ValuePolynomial[])[];
  readonly cardClass: readonly ValuePolynomial[];
  /**
   * Evaluate every entry and rational class size at the prime power q=p^f.
   * Return bigint values and retain the row/column labels of this symbolic table.
   * @throws RangeError for a non-prime-power or unsafe field size, incompatible characteristic,
   * or a central-character/G2 residue branch incompatible with this table.
   */
  specialize(fieldSize: number | bigint): NumericValueTable;
}

/** Exact values a+b*sqrt(d) at q=p^f, with squarefree d and integer class sizes. */
export interface SquareRootNumericValueTable extends Omit<NumericValueTable, 'scalar'> {
  readonly scalar: readonly (readonly QuadraticNumber[])[];
}

/** A table over Q[q^(1/2),q^(-1/2)], retaining half-integral Springer normalizations. */
export interface SquareRootSymbolicValueTable
  extends Omit<SymbolicValueTable, 'scalar' | 'specialize'> {
  readonly scalar: readonly (readonly SquareRootLaurentPolynomial[])[];
  /**
   * Specialize at q=p^f using the positive real square root, retaining exact quadratic coordinates.
   * @throws RangeError for an unsafe/non-prime-power field, incompatible characteristic,
   * or a central-character/residue branch incompatible with this table.
   */
  specialize(fieldSize: number | bigint): SquareRootNumericValueTable;
}

/** Green or actual values with cyclotomic coefficients and exact positive real radicals. */
export interface ExactNumericValueTable extends Omit<NumericValueTable, 'scalar'> {
  readonly scalar: readonly (readonly CyclotomicRadicalValue[])[];
}

/** Exact cyclotomic Laurent polynomials in sqrt(q), with rational class-size polynomials. */
export interface ExactSymbolicValueTable extends Omit<SymbolicValueTable, 'scalar' | 'specialize'> {
  readonly scalar: readonly (readonly CyclotomicHalfPolynomial[])[];
  /**
   * Evaluate every entry and class size at a safe integer prime power, preserving labels.
   * Cyclotomic coefficients remain exact and radicals use the positive real square root.
   * @throws RangeError for an invalid field, incompatible characteristic or central-character branch.
   */
  specialize(fieldSize: number | bigint): ExactNumericValueTable;
}

/** Exact values over Q(zeta3); class cardinalities remain integers. */
export interface CyclotomicNumericValueTable extends Omit<NumericValueTable, 'scalar'> {
  readonly scalar: readonly (readonly Cyclotomic3[])[];
}

/**
 * A symbolic value matrix over Q(zeta3)[q,q^-1], with rational class-size polynomials.
 * Each coefficient is exact in the basis (1, zeta3), where zeta3^2+zeta3+1=0.
 */
export interface CyclotomicSymbolicValueTable
  extends Omit<SymbolicValueTable, 'scalar' | 'specialize'> {
  readonly scalar: readonly (readonly CyclotomicLaurentPolynomial[])[];
  /**
   * Evaluate the table at q=p^f, retaining exact Cyclotomic3 scalars and bigint class sizes.
   * @throws RangeError for a non-prime-power or unsafe field size, incompatible characteristic,
   * or an incompatible G2 residue branch.
   */
  specialize(fieldSize: number | bigint): CyclotomicNumericValueTable;
}
