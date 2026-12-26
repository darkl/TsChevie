import {
  rootdatum,
  goNonsquareOuterCharacterExpression,
  projectiveOrthogonalOuterCharacterExpression,
  type RootDatum,
  type RootDatumCoset,
  type GONonsquareOuterCharacter,
  type GOWeightedLineCharacter,
  type GONonsquareOuterClass,
  type GONonsquareOuterCharacterExpression,
  type ProjectiveOrthogonalOuterCharacterExpression,
} from '../../src/index.js';

/** The two vector Witt forms used by the ordinary orthogonal tests. */
export type OrthogonalForm = 'split' | 'nonsplit';

/** A public GO or full rational PGO expression, with its original character and class marks. */
export type GOOuterExpression =
  | GONonsquareOuterCharacterExpression
  | ProjectiveOrthogonalOuterCharacterExpression;

/** Select the vector or adjoint lattice while keeping the same rank and Witt form. */
export function goOuterDatum(
  rank: number,
  form: OrthogonalForm,
  projective: boolean = false,
): RootDatum | RootDatumCoset {
  if (projective) {
    if (form === 'split') {
      return rootdatum('pso', 2 * rank);
    }
    return rootdatum('pso-', 2 * rank);
  }
  if (form === 'split') {
    return rootdatum('so', 2 * rank);
  }
  return rootdatum('so-', 2 * rank);
}

/** Evaluate a supplied label through the public entry point for the selected scalar quotient.
 * This shares test setup only. Expected polynomials and independent fixtures stay in each test. */
export function goOuterExpression(
  rank: number,
  form: OrthogonalForm,
  character: GONonsquareOuterCharacter | GOWeightedLineCharacter,
  parameter: GONonsquareOuterClass,
  projective: boolean = false,
): GOOuterExpression {
  const group = goOuterDatum(rank, form, projective);
  if (projective) {
    return projectiveOrthogonalOuterCharacterExpression(group, character, parameter);
  }
  return goNonsquareOuterCharacterExpression(group, character, parameter);
}
