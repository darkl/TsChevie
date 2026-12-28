import type {
  HeckeG2CharacterParameter,
  HeckeF4CharacterParameter,
} from '../characters/HeckeCharacterTypes.js';
import type { MultivariateLaurentPolynomial } from '../../algebra/MultivariateLaurentPolynomial.js';
import type { IndexedHeckeRepresentation } from './Types.js';

/** A generic exceptional row obtained from direct generator formulas.
 * All class traces are computed from the action and checked against the
 * ordered table. Singular specializations need not remain irreducible. */
export interface ExplicitHeckeRepresentation extends IndexedHeckeRepresentation {
  readonly label: string;
  /** G2 determinant-product choice before the row's sign, when it was needed. */
  readonly rootProduct: MultivariateLaurentPolynomial | undefined;
  readonly parameter: HeckeG2CharacterParameter | HeckeF4CharacterParameter;
}
