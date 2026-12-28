import type { Word } from '../../coxeter/Coxeter.js';
import type { HeckeFactorParameter } from '../characters/HeckeCharacterTypes.js';
import type { WeylCharacterRow, WeylClassColumn } from './Types.js';

/** One ordinary connected table; no dense matrix or full classical axis required. */
export interface WeylFactor {
  readonly family: HeckeFactorParameter['family'];
  readonly size: bigint;
  readonly order: bigint;
  /** Native row of the trivial character. */
  readonly trivial: bigint;
  row(index: bigint): WeylCharacterRow & { readonly parameter: HeckeFactorParameter };
  column(index: bigint): WeylClassColumn & { readonly parameter: HeckeFactorParameter };
  rowIndex(parameter: HeckeFactorParameter): bigint;
  classIndex(parameter: HeckeFactorParameter): bigint;
  value(row: bigint, column: bigint): bigint;
  power(column: bigint, exponent: bigint): bigint;
  classOf(word: Word): bigint;
}
