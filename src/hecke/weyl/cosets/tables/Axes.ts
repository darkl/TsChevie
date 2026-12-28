import type { Word } from '../../../../coxeter/Coxeter.js';
import type { WeylCosetFactorParameter } from './Types.js';

export interface LocalRow {
  readonly ordinaryIndex: bigint;
  readonly label: string;
  readonly parameter: WeylCosetFactorParameter;
}
export interface LocalColumn {
  readonly word: Word;
  readonly label: string;
  readonly parameter: WeylCosetFactorParameter;
  readonly centralizer: bigint;
}
export interface LocalAxes {
  readonly size: bigint;
  row(index: bigint): LocalRow;
  column(index: bigint): LocalColumn;
  rowIndex(parameter: WeylCosetFactorParameter): bigint;
  classIndex(parameter: WeylCosetFactorParameter): bigint;
  classOf(word: Word): bigint;
}
/** Local label requests must match this provider and the selected axis. */
export function wrongParameter(): never {
  throw new RangeError('Parameter outside the native Weyl coset axis');
}
