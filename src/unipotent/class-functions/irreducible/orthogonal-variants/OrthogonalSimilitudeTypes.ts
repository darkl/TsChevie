import type { RootDatum } from '../../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import type { SymbolicElement } from '../../symbolic/SymbolicElementTypes.js';
import type { EvenOrthogonalRegularCycleParameter } from '../../symbolic/ConstrainedExpressionTypes.js';
import type { EvenOrthogonalJordanParameter } from '../../catalogs/orthogonal/EvenOrthogonalJordanTypes.js';
import type { EvenOrthogonalCharacteristicTwoCharacter } from '../../catalogs/orthogonal/CharacteristicTwoTypes.js';
import type { OrthogonalJordanCharacter } from '../orthogonal/OrthogonalCharacterTypes.js';
import type { OrthogonalCharacterExpression } from '../orthogonal/OrthogonalCharacterExpression.js';
import type { CharacteristicTwoOrthogonalCharacterExpression } from '../orthogonal/CharacteristicTwoCharacters.js';
import type { EvenOrthogonalOuterCharacterExpression } from '../full-orthogonal/OuterExpression.js';
import type {
  OddFieldOrthogonalOuterClass,
  EvenFieldOrthogonalOuterClass,
  OrthogonalExtension,
} from '../full-orthogonal/OuterTypes.js';

/** Even-dimensional similitudes in the supplied SO vector frame and full Frobenius. */
export interface EvenOrthogonalSimilitudeInput {
  readonly kind: 'go' | 'gso';
  /** Split or nonsplit SO. At odd q the evaluator's group is the square-multiplier subgroup. */
  readonly specialOrthogonal: RootDatum | RootDatumCoset;
}

/** A scalar character tensored with one SO row or an ordered full O row. */
export interface EvenOrthogonalSimilitudeCharacter {
  readonly orthogonal: OrthogonalJordanCharacter | EvenOrthogonalCharacteristicTwoCharacter;
  /** Independent character of F_q^*, evaluated on c in g=c*h. */
  readonly scalarCharacter: string;
  /** Required for GO, including on its identity component. GSO uses the SO row directly. */
  readonly extension?: OrthogonalExtension;
}

/** Supplied isometry classes, including the two components of full O. */
export type EvenOrthogonalSimilitudeIsometryClass =
  | EvenOrthogonalRegularCycleParameter
  | EvenOrthogonalJordanParameter
  | OddFieldOrthogonalOuterClass
  | EvenFieldOrthogonalOuterClass;

/** A normalized rational class h together with the scalar multiplying it. */
export interface EvenOrthogonalSimilitudeParameter {
  /** Jordan data for h=g/c in the supplied vector frame. */
  readonly orthogonal: EvenOrthogonalSimilitudeIsometryClass;
  readonly multiplier: SymbolicElement;
  /** A base-field c satisfying c^2=multiplier. Odd q requires a supplied root. */
  readonly scalarRoot?: SymbolicElement;
}

/** Existing SO and O expressions used individually before scalar transport. */
export type EvenOrthogonalSimilitudeSource =
  | OrthogonalCharacterExpression
  | CharacteristicTwoOrthogonalCharacterExpression
  | EvenOrthogonalOuterCharacterExpression;
