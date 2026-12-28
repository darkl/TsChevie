import type { Word } from '../../../coxeter/Coxeter.js';
import type { HeckeAlgebra } from '../../HeckeAlgebra.js';
import type { Column } from '../../representation/MatrixAction.js';
import type { WeylCharacterTable } from '../Types.js';
import type { WeylPreferredLabel } from './Types.js';

export interface CosetFactor {
  readonly algebra: HeckeAlgebra;
  readonly table: WeylCharacterTable;
  readonly generators: Word;
}
export interface LocalModel {
  readonly dimension: number;
  generator(s: number, source: number): Column;
  phi(source: number): Column;
}
export interface LocalExtension {
  readonly family: WeylPreferredLabel['family'];
  readonly label: string;
  readonly degree: bigint;
  trace(word: Word): bigint;
  model(): Promise<LocalModel>;
}
export interface LocalProvider {
  extension(row: bigint): LocalExtension;
}
export interface CosetOrbit {
  readonly components: readonly number[];
  readonly base: CosetFactor;
  /** One target-local to base-local generator map per component of this cycle. */
  readonly pullbacks: readonly Word[];
  readonly provider: LocalProvider;
}
export interface CosetContext {
  readonly algebra: HeckeAlgebra;
  readonly ordinary: WeylCharacterTable;
  readonly factors: readonly CosetFactor[];
  readonly diagram: Word;
  readonly diagramOrder: number;
  readonly orbits: readonly CosetOrbit[];
}
