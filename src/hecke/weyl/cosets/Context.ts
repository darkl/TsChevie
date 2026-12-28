import type { CosetLocalAction } from '../../representation/CosetAction.js';
import type { LocalAxes } from './tables/Axes.js';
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
export type LocalModel = CosetLocalAction;
export interface LocalExtension {
  readonly family: WeylPreferredLabel['family'];
  readonly label: string;
  readonly degree: bigint;
  trace(word: Word): bigint;
  model(): Promise<LocalModel>;
}
export interface LocalProvider {
  axes(): Promise<LocalAxes>;
  extension(row: bigint): LocalExtension;
}
export interface CosetOrbit {
  readonly returnDiagram: Word;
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

/** Descent-of-scalars norm in the base frame of one component cycle. */
export function orbitWord(
  context: Pick<CosetContext, 'factors'>,
  orbit: CosetOrbit,
  input: Word,
): Word {
  return orbit.components.flatMap((component, j) => {
    const generators = context.factors[component].generators;
    return input
      .filter((s) => generators.includes(s))
      .map((s) => orbit.pullbacks[j][generators.indexOf(s)]);
  });
}
