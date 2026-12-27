import type { CyclotomicHalfPolynomial as Polynomial } from '../../../../../algebra/CyclotomicHalfPolynomial.js';
import type { LaurentPolynomial } from '../../../../../algebra/LaurentPolynomial.js';
import type { Matrix } from '../../../../../algebra/Matrix.js';
import type { Rational } from '../../../../../algebra/Rational.js';
import type { RationalLaurentPolynomial } from '../../../../../algebra/RationalLaurentPolynomial.js';
import type {
  GeneralLinearClassType,
  GeneralLinearPrimaryType,
} from '../../../DeligneLusztigTypes.js';
import type { IntermediateTypeAExpression } from '../IntermediateTypeAExpression.js';

type Integers = readonly (number | bigint)[];
type Point = readonly Rational[];

/** Split linear or inverse-Frobenius unitary determinant convention. */
export type IntermediateTypeAForm = 'linear' | 'unitary';

/** Degree and partition after multiplying all phases by the scalar stabilizer order h.
 * The signed cyclic exponent of the compressed orbit is residue modulo h. */
export interface IntermediateTypeAPrimary extends GeneralLinearPrimaryType {
  readonly residue: number;
}

/** A decorated spectrum modulo its full rational scalar stabilizer, on either side.
 * The weighted size of primary is n/order. */
export interface IntermediateTypeAProfile {
  readonly order: number;
  readonly primary: readonly IntermediateTypeAPrimary[];
}

/** One compressed orbit. On the uncompressed spectrum it gives copies distinct
 * Frobenius orbits of length period. The last translation rotates by rotation slots. */
export interface IntermediateTypeACoordinate extends IntermediateTypeAPrimary {
  readonly modulus: LaurentPolynomial;
  /** Copy j has full cyclic exponent slope·k + stride·j modulo q^period−ε^period. */
  readonly slope: RationalLaurentPolynomial;
  /** Shift of the full cyclic exponent between successive copies. */
  readonly stride: RationalLaurentPolynomial;
  readonly copies: number;
  readonly period: number;
  readonly rotation: number;
}

/** The field and both actions on a branch of the symbolic catalog. */
export interface IntermediateTypeADomain {
  readonly dimension: number;
  readonly form: IntermediateTypeAForm;
  /** ε for the determinant group of order q−ε. */
  readonly step: 1 | -1;
  readonly kernelOrder: number;
  readonly kernelCoordinates: readonly bigint[];
  readonly frobenius: Matrix;
  /** Require gcd(2n,q−ε) to equal this index. */
  readonly fieldIndex: number;
  /** If greater than one, this integer must be a power of the characteristic. */
  readonly requiredPrimePart: number;
  /** Order of the rational kernel, also the number of lifting obstructions. */
  readonly obstructionCount: number;
  /** Order of the determinant twists identifying full-group rows. */
  readonly determinantIndex: number;
  /** Order of the rational kernel acting trivially on the torus coordinate. */
  readonly scalarKernel: number;
}

interface Family {
  readonly domain: IntermediateTypeADomain;
  readonly profile: IntermediateTypeAProfile;
  readonly coordinates: readonly IntermediateTypeACoordinate[];
  /** GL or GU Jordan profile before scalar compression, in the expanded slot order. */
  readonly expanded: GeneralLinearClassType;
  /** Full permutation for translation by 1/h, in Frobenius slot order. */
  readonly permutation: readonly number[];
  /** Exact number of orbits, including all central coordinates for this one mark. */
  readonly multiplicity: RationalLaurentPolynomial;
}

/** A row before choosing a field, with the scalar extension relative to b·w.
 * The scalar weight is b·w + m·extension. Omission selects the first compatible one. */
export interface IntermediateTypeARowStarts {
  readonly starts: Integers;
  readonly torusWeight?: Integers;
  readonly extension?: number;
}

/** A class before choosing a field, in the marked Jordan or Hermitian frame.
 * Omission of torus selects zero Smith digits in the prescribed discrepancy fibre. */
export interface IntermediateTypeAClassStarts {
  readonly starts: Integers;
  readonly torus?: Point;
}

/** Supplied full-group lift. In degree d an exponent k represents the phase
 * ε^(d−1) k/(q^d−ε^d) in turns, in both the class and the dual coordinates. */
interface FullLift {
  readonly primary: GeneralLinearClassType;
  readonly exponents: Integers;
}

/** A full-group dual label and one choice of central extension. */
export interface IntermediateTypeARowLift extends FullLift {
  readonly torusWeight?: Integers;
  readonly scalarWeight?: number | bigint;
  /** Constituent index for the subgroup of allowed self-twists. Defaults to zero. */
  readonly index?: number;
}

/** The class represented by (t,ξ⁻¹g) with det(g)=ξⁿ in §35. */
export interface IntermediateTypeAClassLift extends FullLift {
  readonly scalar: Rational;
  readonly torus?: Point;
  /** Determinant exponent comparing the supplied origin to the fixed cut. */
  readonly originPower?: number;
  /** Transporter exponent relative to that origin. */
  readonly labelPower?: number;
}

/** Normalization of the fixed Jordan or Hermitian reference and its additive character. */
export interface IntermediateTypeAMarks {
  readonly originPower?: number;
  readonly additiveCharacterSquareClass?: 1 | -1;
}

/** A class family for one lifting obstruction and one determinant label. */
export interface IntermediateTypeAClassFamily extends Family {
  /** Zero exactly on the image of rational points of T × SL (or T × SU). */
  readonly obstruction: number;
  /** Exponent of det(g) on the normalized lift, taken modulo q−ε. */
  readonly determinantExponent: number;
  /** Determinant exponent relative to the chosen Jordan or Hermitian reference. */
  readonly labelPower: number;
  /** Number of determinant labels left after fusion in this quotient. */
  readonly markCount: number;
  /** Number of kernel translates fixing the full decorated lift and torus point. */
  readonly stabilizer: number;
  readonly centralizerOrder: LaurentPolynomial;
  readonly classSize: RationalLaurentPolynomial;
  /** Check the field and tuple, then choose a common representative of its translates. */
  specialize(
    fieldSize: number | bigint,
    point: IntermediateTypeAClassStarts,
  ): IntermediateTypeAClass;
}

/** One ordered row per admissible central label and orbit of the allowed twists. */
export interface IntermediateTypeARowFamily extends Family {
  /** Zero-based constituent in the ordered restriction, before any scalar extension. */
  readonly index: number;
  /** Number of ordered constituents after restriction. */
  readonly order: number;
  readonly degree: RationalLaurentPolynomial;
  /** Check the field and tuple and reduce the dual determinant twists. */
  specialize(fieldSize: number | bigint, point: IntermediateTypeARowStarts): IntermediateTypeARow;
  /** Assemble the full symbolic projector with the induced slot permutation. */
  expression(
    column: IntermediateTypeAClassFamily,
    marks?: IntermediateTypeAMarks,
  ): IntermediateTypeAValue;
}

/** The ordinary expression on expanded slots, with its two compressed domains. */
export interface IntermediateTypeAValue {
  readonly row: IntermediateTypeARowFamily;
  readonly column: IntermediateTypeAClassFamily;
  readonly formula: IntermediateTypeAExpression;
  /** Validate compressed coordinates and resolve only the phases of the polynomial. */
  polynomialValue(
    fieldSize: number | bigint,
    row: IntermediateTypeARowStarts,
    column: IntermediateTypeAClassStarts,
  ): Polynomial;
}

interface Representative {
  /** Canonical comparison key within this catalog and field. */
  readonly key: string;
  readonly fieldSize: bigint;
  /** Compressed canonical starts. */
  readonly starts: readonly bigint[];
  /** Exponents in the expanded full-group lift. */
  readonly exponents: readonly bigint[];
}

/** An individual quotient row with its normalized central weight. */
export interface IntermediateTypeARow extends Representative {
  readonly family: IntermediateTypeARowFamily;
  readonly degree: bigint;
  readonly torusWeight: readonly bigint[];
  readonly scalarWeight: bigint;
  readonly extension: number;
  /** Resolve the exact class value, retaining powers of √q. */
  value(column: IntermediateTypeAClass, marks?: IntermediateTypeAMarks): Polynomial;
}

/** One quotient class in the fixed determinant frame. */
export interface IntermediateTypeAClass extends Representative {
  readonly family: IntermediateTypeAClassFamily;
  readonly scalar: Rational;
  readonly torus: Point;
  readonly centralizerOrder: bigint;
  readonly classSize: bigint;
}

/** Conditional families at one gcd(2n,q−ε), with no choice of field size. */
export interface IntermediateTypeABranch extends IntermediateTypeADomain {
  /** Stream class families, optionally selecting a single compressed profile. */
  classFamilies(
    profile?: IntermediateTypeAProfile,
  ): IterableIterator<IntermediateTypeAClassFamily, void, undefined>;
  /** Stream dual families, optionally selecting a single compressed profile. */
  rowFamilies(
    profile?: IntermediateTypeAProfile,
  ): IterableIterator<IntermediateTypeARowFamily, void, undefined>;
}

/** Canonical lifts and orbit reduction for one admissible field. */
export interface IntermediateTypeAField {
  readonly fieldSize: bigint;
  readonly branch: IntermediateTypeABranch;
  /** Enumerate one class per central orbit and determinant mark. */
  classes(
    profile?: IntermediateTypeAProfile,
  ): IterableIterator<IntermediateTypeAClass, void, undefined>;
  /** Enumerate each constituent of one representative per dual twist orbit. */
  rows(profile?: IntermediateTypeAProfile): IterableIterator<IntermediateTypeARow, void, undefined>;
  /** Reduce any rational full-group lift, carrying the given origin to the fixed cut. */
  reduceClass(lift: IntermediateTypeAClassLift): IntermediateTypeAClass;
  /** Divide out determinant twists and central weight-lattice translations. */
  reduceRow(lift: IntermediateTypeARowLift): IntermediateTypeARow;
}

/** Ordinary characters and classes of rational points of (T × SL_n)/D. */
export interface IntermediateTypeACatalog {
  readonly dimension: number;
  readonly form: IntermediateTypeAForm;
  readonly groupOrder: LaurentPolynomial;
  readonly centralOrder: LaurentPolynomial;
  /** Possible divisors of 2n to use as congruence conditions. */
  readonly fieldIndices: readonly number[];
  /** Work symbolically on gcd(2n,q−ε)=fieldIndex. */
  branch(fieldIndex: number): IntermediateTypeABranch;
  /** Select the field branch and the actual lattices for reduction or enumeration. */
  at(fieldSize: number | bigint): IntermediateTypeAField;
}
