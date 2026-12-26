import type { Matrix } from '../../../../../algebra/Matrix.js';
import type { RootDatum } from '../../../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../../../rootdata/RootDatumCoset.js';
import type { DeligneLusztigExpressionSpecialization } from '../../../symbolic/ExpressionTypes.js';
import type { SpecializedOrthogonalCharacterExpression } from '../../orthogonal/OrthogonalCharacterTypes.js';
import {
  goCharacterExpression,
  type GOCharacter,
  type GOCharacterExpression,
} from '../full/GOCharacterExpression.js';
import type { GOClass } from '../full/GOInducedTypes.js';
import { projectiveOrthogonalDomain } from './ProjectiveOrthogonalDomain.js';
import {
  projectiveOrthogonalDescent,
  specializeOrthogonalQuotient,
} from './ProjectiveOrthogonalDescent.js';

/** An ordinary character of full rational PGO evaluated on a supplied GO lift. */
export interface PGOCharacterExpression extends GOCharacterExpression {
  readonly kind: 'adjoint-full';
  /** Vector fork of the covering map in the supplied adjoint lattice. */
  readonly rootOrder: readonly number[];
  readonly coveringWeights: Matrix;
  /** Original GO pullback. Scalar descent is imposed on the projective expression. */
  readonly lift: GOCharacterExpression;
}

/** Evaluate a full rational PGO row in either Witt form at odd q.
 * Supply an adjoint datum and the GO label and class of a lift. Scalar descent uses
 * the original determinant characters and fixed-space and spinor offsets on every branch.
 * @see goCharacterExpression
 * @throws RangeError for incompatible root data, Clifford choices or class marks. */
export function pgoCharacterExpression(
  input: RootDatum | RootDatumCoset,
  character: GOCharacter,
  parameter: GOClass,
  maximumTerms?: number,
): PGOCharacterExpression {
  const { group, coset, rootOrder, coveringWeights, specialOrthogonal, form } =
    projectiveOrthogonalDomain(input);
  const lift = goCharacterExpression(specialOrthogonal, character, parameter, maximumTerms);
  const row = lift.character.connected.orthogonal;
  const characterConditions = Object.freeze([
    ...lift.characterConditions,
    projectiveOrthogonalDescent(row, group.rank, form, true),
  ]);
  return Object.freeze({
    kind: 'adjoint-full' as const,
    group,
    ...(coset && { coset }),
    rootOrder,
    coveringWeights,
    lift,
    character: lift.character,
    parameter: lift.parameter,
    degree: lift.degree,
    characterCoordinates: lift.characterCoordinates,
    characterConditions,
    conditions: lift.conditions,
    terms: lift.terms,
    specialize(
      options: DeligneLusztigExpressionSpecialization,
    ): SpecializedOrthogonalCharacterExpression {
      return specializeOrthogonalQuotient(lift, row, characterConditions, options);
    },
  });
}
