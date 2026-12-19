import type { RootDatum } from '../../../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../../../rootdata/RootDatumCoset.js';
import type { Matrix } from '../../../../../algebra/Matrix.js';
import type { DeligneLusztigExpressionSpecialization } from '../../../symbolic/ExpressionTypes.js';
import type {
  OrthogonalCharacterCondition,
  SpecializedOrthogonalCharacterExpression,
} from '../../orthogonal/OrthogonalCharacterTypes.js';
import { projectiveOrthogonalDomain } from './ProjectiveOrthogonalDomain.js';
import {
  projectiveOrthogonalDescent,
  specializeOrthogonalQuotient,
} from './ProjectiveOrthogonalDescent.js';
import { GOInducedCharacterExpression } from '../full/GOInducedExpression.js';
import type { GOInducedClass } from '../full/GOInducedTypes.js';
import type { GSOCharacter } from '../GSOTypes.js';

/** Scalar-trivial Clifford-induced rows of full rational PGO in either Witt form at odd q. */
export class ProjectiveOrthogonalInducedCharacterExpression {
  readonly kind = 'adjoint-induced' as const;
  readonly group: RootDatum;
  readonly coset?: RootDatumCoset;
  readonly rootOrder: readonly number[];
  readonly coveringWeights: Matrix;
  readonly lift: GOInducedCharacterExpression;
  readonly character: GSOCharacter;
  readonly parameter: GOInducedClass;
  readonly degree: GOInducedCharacterExpression['degree'];
  readonly characterCoordinates: GOInducedCharacterExpression['characterCoordinates'];
  readonly characterConditions: readonly OrthogonalCharacterCondition[];
  readonly conditions: GOInducedCharacterExpression['conditions'];
  readonly terms: GOInducedCharacterExpression['terms'];

  /** Descend the induced GO row through its full scalar center after checking the adjoint lattice.
   * Scalar descent is required even on a zero outer trace.
   * @throws RangeError for incompatible lattices, labels, classes or central character. */
  constructor(
    input: RootDatum | RootDatumCoset,
    character: GSOCharacter,
    parameter: GOInducedClass,
    maximumTerms?: number,
  ) {
    const domain = projectiveOrthogonalDomain(input);
    const source = new GOInducedCharacterExpression(
      domain.specialOrthogonal,
      character,
      parameter,
      maximumTerms,
    );
    this.group = domain.group;
    if (domain.coset) {
      this.coset = domain.coset;
    }
    this.rootOrder = domain.rootOrder;
    this.coveringWeights = domain.coveringWeights;
    this.lift = source;
    this.character = source.character;
    this.parameter = source.parameter;
    this.degree = source.degree;
    this.characterCoordinates = source.characterCoordinates;
    this.characterConditions = Object.freeze([
      ...source.characterConditions,
      projectiveOrthogonalDescent(
        source.character.orthogonal,
        domain.group.rank,
        domain.form,
        true,
      ),
    ]);
    this.conditions = source.conditions;
    this.terms = source.terms;
    Object.freeze(this);
  }

  /** Check the supplied rational lift and scalar-trivial pullback before returning its value. */
  specialize(
    options: DeligneLusztigExpressionSpecialization,
  ): SpecializedOrthogonalCharacterExpression {
    return specializeOrthogonalQuotient(
      this.lift,
      this.character.orthogonal,
      this.characterConditions,
      options,
    );
  }
}

/** Evaluate a full PGO Clifford-induced row on a supplied proper or improper rational lift.
 * @throws RangeError outside the certified induced family or for a failed scalar descent. */
export function projectiveOrthogonalInducedCharacterExpression(
  input: RootDatum | RootDatumCoset,
  character: GSOCharacter,
  parameter: GOInducedClass,
  maximumTerms?: number,
): ProjectiveOrthogonalInducedCharacterExpression {
  return new ProjectiveOrthogonalInducedCharacterExpression(
    input,
    character,
    parameter,
    maximumTerms,
  );
}
