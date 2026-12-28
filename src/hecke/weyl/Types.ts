import type { Rational } from '../../algebra/Rational.js';
import type { Coxeter, Word } from '../../coxeter/Coxeter.js';
import type { HeckeFactorParameter } from '../characters/HeckeCharacterTypes.js';

/** Exact flat position or one exact position per identified Cartan component. */
export type WeylTableIndex = number | bigint | readonly (number | bigint)[];
/** Integer or rational ordinary class-function coefficient. */
export type WeylScalar = Rational | number | bigint;

/** Native tensor label, with the last component varying fastest. */
export interface WeylProductParameter {
  readonly family: 'product';
  readonly kind: 'character' | 'class';
  readonly indices: readonly (number | bigint)[];
  readonly factors: readonly HeckeFactorParameter[];
}
/** Native Weyl labels shared with the generic Hecke providers. */
export type WeylParameter = HeckeFactorParameter | WeylProductParameter;

/** A single ordinary character, without materializing the character axis. */
export interface WeylCharacterRow {
  readonly index: bigint;
  readonly label: string;
  readonly parameter: WeylParameter;
  readonly degree: bigint;
}
/** A conjugacy class in the caller's original generator frame. */
export interface WeylClassColumn {
  readonly index: bigint;
  readonly label: string;
  readonly parameter: WeylParameter;
  readonly word: Word;
  readonly order: bigint;
  readonly centralizer: bigint;
  readonly classSize: bigint;
}
/** Exact Fourier coefficient against an ordered ordinary irreducible. */
export interface WeylCoefficient extends WeylCharacterRow {
  readonly multiplicity: Rational;
}
/** An integral, possibly negative, ordinary character multiplicity. */
export interface WeylConstituent extends WeylCharacterRow {
  readonly multiplicity: bigint;
}
/** Explicit bounds for operations which must sum classes or enumerate support. */
export interface WeylClassFunctionOptions {
  /** Maximum classes per required sum. Default 1,000,000; known pairings need no sum. */
  readonly maxClasses?: number | bigint;
  /** Maximum nonzero terms considered or accumulated in a decomposition. Default 100,000. */
  readonly maxConstituents?: number | bigint;
}

/**
 * Rational-valued ordinary class functions. Scalar products use the group
 * centralizers, never a generic Hecke symmetrizing trace. Arithmetic requires
 * the same table object so ordered labels and generator frames remain fixed.
 */
export interface WeylClassFunction {
  readonly table: WeylCharacterTable;
  /** Value on the identity class. */
  readonly degree: Rational;
  /** Explicit dense request, subject to JavaScript's array length limit. */
  readonly values: readonly Rational[];
  /** Evaluate one native class, caching only requested values. */
  value(column: WeylTableIndex): Rational;
  /** Pointwise sum on the same ordered table. */
  add(other: WeylClassFunction): WeylClassFunction;
  /** Pointwise difference on the same ordered table. */
  sub(other: WeylClassFunction): WeylClassFunction;
  /** Multiply all values by an exact rational scalar. */
  scale(scalar: WeylScalar): WeylClassFunction;
  /** Internal tensor product, evaluated pointwise on ordinary classes. */
  tensor(other: WeylClassFunction): WeylClassFunction;
  /** Return the centralizer-weighted ordinary pairing as an exact Rational. */
  scalarProduct(other: WeylClassFunction, options?: WeylClassFunctionOptions): Rational;
  /** One exact coefficient without enumerating all character rows. */
  multiplicity(row: WeylTableIndex, options?: WeylClassFunctionOptions): Rational;
  /** Nonzero coefficients in native increasing row order, retaining rational values. */
  coefficients(options?: WeylClassFunctionOptions): Generator<WeylCoefficient, void, undefined>;
  /** Integral nonzero constituents; throw on a nonintegral coefficient. */
  decompose(options?: WeylClassFunctionOptions): Generator<WeylConstituent, void, undefined>;
}

/**
 * Indexed ordinary Weyl tables for finite crystallographic Cartan diagrams.
 * Entries are exact integers. Classical axes are unranked on demand; products
 * are sparse Kronecker products. The rank-zero table is the unit, labeled by [1].
 */
export interface WeylCharacterTable {
  readonly group: Coxeter;
  readonly family: WeylParameter['family'];
  readonly size: bigint;
  readonly order: bigint;
  readonly factorSizes: readonly bigint[];
  /** Select one native ordinary row and its exact hook or catalog degree. */
  row(index: WeylTableIndex): WeylCharacterRow;
  /** Select one class, including its native word in the ambient generator frame. */
  column(index: WeylTableIndex): WeylClassColumn;
  /** Locate a native character label, rejecting inconsistent product positions. */
  rowIndex(parameter: WeylParameter): bigint;
  /** Locate a native class label, retaining both split D orientations. */
  classIndex(parameter: WeylParameter): bigint;
  /** Iterate native character metadata without a dense array request. */
  rows(): Generator<WeylCharacterRow, void, undefined>;
  /** Iterate native class metadata without enumerating Weyl elements. */
  columns(): Generator<WeylClassColumn, void, undefined>;
  /** Evaluate one exact ordinary character value, with product factorization. */
  value(row: WeylTableIndex, column: WeylTableIndex): bigint;
  /** Class containing g^exponent, including negative and zero exponents. */
  power(column: WeylTableIndex, exponent: number | bigint): bigint;
  /** Recognize a written Weyl word exactly, including native split D classes. */
  classOf(word: Word): bigint;
  /** Explicit dense power-map request. Prefer power() for large axes. */
  powerMap(exponent: number | bigint): readonly bigint[];
  /** Select an irreducible ordinary character as a lazy class function. */
  character(row: WeylTableIndex): WeylClassFunction;
  /** Construct a scalar multiple of the product trivial character. */
  constant(value: WeylScalar): WeylClassFunction;
  /** Snapshot a dense vector, or evaluate a callback lazily in exact native order. */
  classFunction(
    values: readonly WeylScalar[] | ((column: bigint) => WeylScalar),
  ): WeylClassFunction;
}
