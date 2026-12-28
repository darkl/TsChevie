import type { Word } from '../../coxeter/Coxeter.js';
import type { HeckeAlgebra } from '../HeckeAlgebra.js';
import type { HeckeElement } from '../HeckeElement.js';
import type { CosetLocalAction } from '../representation/CosetAction.js';
import type { CosetOrbit } from '../weyl/cosets/Context.js';
import type { LocalAxes } from '../weyl/cosets/tables/Axes.js';
import type { HeckeFactorOptions } from '../characters/HeckeCharacterTypes.js';
import type { HeckeCosetNormalization } from './Types.js';
import type { MultivariateLaurentPolynomial as P } from '../../algebra/MultivariateLaurentPolynomial.js';

export interface GenericLocalExtension {
  readonly normalization: Omit<HeckeCosetNormalization, 'components'>;
  value(column: bigint): P;
  trace(input: Word | HeckeElement): P;
  model(): Promise<CosetLocalAction>;
}
export interface GenericLocalProvider {
  extension(row: bigint): GenericLocalExtension;
}
export interface GenericLocalContext {
  readonly algebra: HeckeAlgebra;
  readonly orbit: CosetOrbit;
  readonly axes: LocalAxes;
  readonly options: HeckeFactorOptions;
  readonly maxStates: bigint;
}
