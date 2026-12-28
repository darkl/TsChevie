import type { Word } from '../../../../coxeter/Coxeter.js';
import type { HeckeFactorParameter } from '../../../characters/HeckeCharacterTypes.js';
import type { Bipartition } from '../../../../unipotent/classical/characters/ClassicalSymbols.js';
import type { WeylTableIndex } from '../../Types.js';
import type { WeylCosetCharacters, PreferredWeylExtension } from '../Types.js';

/** Local native coset label; a preferred 2D character keeps its ordered B pair. */
export type WeylCosetFactorParameter =
  | { readonly family: 'split' | '2A' | '2E6'; readonly parameter: HeckeFactorParameter }
  | { readonly family: '2D'; readonly bipartition: Bipartition }
  | { readonly family: '3D4'; readonly kind: 'character'; readonly bipartition: Bipartition }
  | { readonly family: '3D4'; readonly kind: 'class'; readonly name: string };
/** Cartesian labels are indexed by component cycles, last cycle fastest. */
export interface WeylCosetProductParameter {
  readonly family: 'product';
  readonly kind: 'character' | 'class';
  readonly indices: readonly (number | bigint)[];
  readonly factors: readonly WeylCosetFactorParameter[];
}
/** Native local label or a tuple of labels over component cycles. */
export type WeylCosetParameter = WeylCosetFactorParameter | WeylCosetProductParameter;
/** A native preferred row, linked to its unchanged underlying ordinary row. */
export interface WeylCosetRow {
  readonly index: bigint;
  readonly label: string;
  readonly parameter: WeylCosetParameter;
  readonly ordinaryIndex: bigint;
  readonly degree: bigint;
}
/** W-conjugacy class of w Phi in the actual full root-datum extension. */
export interface WeylCosetColumn {
  readonly index: bigint;
  readonly label: string;
  readonly parameter: WeylCosetParameter;
  /** w, in the original frame, followed by the normalized forward Phi. */
  readonly word: Word;
  /** Order of w Phi, including central-lattice action. */
  readonly order: bigint;
  /** Centralizer in W, not in the whole semidirect product. */
  readonly centralizer: bigint;
  readonly classSize: bigint;
}
/** Powers land in W Phi^k; target axes may differ from the source axes. */
export interface WeylCosetPower {
  readonly table: WeylCosetTable;
  readonly index: bigint;
  /** Exact integer power. */
  readonly exponent: bigint;
  /** Residue of k modulo the full source coset order. */
  readonly cosetExponent: bigint;
}
/** A lazy power map with its actual target coset and native target axes. */
export interface WeylCosetPowerMap {
  readonly source: WeylCosetTable;
  readonly target: WeylCosetTable;
  readonly exponent: bigint;
  readonly cosetExponent: bigint;
  /** Image in the target table of one native source column. */
  image(column: WeylTableIndex): bigint;
  /** Iterate the power map without a dense vector. */
  entries(): Generator<{ readonly source: bigint; readonly target: bigint }, void, undefined>;
}
/** Native ordinary coset axes, preferred values and actual class powers.
 * Construction enumerates neither Weyl elements nor a Cartesian class axis. */
export interface WeylCosetTable {
  readonly characters: WeylCosetCharacters;
  readonly size: bigint;
  readonly groupOrder: bigint;
  /** One radix per component cycle. */
  readonly factorSizes: readonly bigint[];
  /** One preferred row in native coset order. */
  row(index: WeylTableIndex): WeylCosetRow;
  /** One native twisted class, with W-centralizer and actual element order. */
  column(index: WeylTableIndex): WeylCosetColumn;
  /** Locate a native preferred character parameter. */
  rowIndex(parameter: WeylCosetParameter): bigint;
  /** Locate a native twisted class parameter. */
  classIndex(parameter: WeylCosetParameter): bigint;
  /** Iterate preferred rows in native increasing order. */
  rows(): Generator<WeylCosetRow, void, undefined>;
  /** Iterate native classes without constructing a dense axis. */
  columns(): Generator<WeylCosetColumn, void, undefined>;
  /** Recognize the W-conjugacy class of w Phi. */
  classOf(word: Word): bigint;
  /** Preferred ordinary coset trace at a native row and column. */
  value(row: WeylTableIndex, column: WeylTableIndex): bigint;
  /** Select the existing preferred extension of a native coset row. */
  extension(row: WeylTableIndex): PreferredWeylExtension;
  /** Exact target table for Phi^k, with extra central action retained. */
  powerTarget(exponent: number | bigint): Promise<WeylCosetTable>;
  /** Class of (w Phi)^k in the returned target coset, for any integer k. */
  power(column: WeylTableIndex, exponent: number | bigint): Promise<WeylCosetPower>;
  /** Construct a lazy map into W Phi^k; no full class vector is allocated. */
  powerMap(exponent: number | bigint): Promise<WeylCosetPowerMap>;
}
