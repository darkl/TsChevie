import { LaurentPolynomial, q } from '../../../../../algebra/LaurentPolynomial.js';
import type { DeligneLusztigExpressionSpecialization } from '../../../symbolic/ExpressionTypes.js';
import { characterExponents } from '../../even-symplectic/EvenCharacterSpecialization.js';
import type {
  OrthogonalCharacterCondition,
  OrthogonalJordanCharacter,
  SpecializedOrthogonalCharacterExpression,
} from '../../orthogonal/OrthogonalCharacterTypes.js';
import { orthogonalScalarDescent } from '../../orthogonal-variants/OrthogonalSimilitudeSource.js';
import type { GSOCharacterExpression } from '../GSOCharacterExpression.js';

type ScalarCondition = Extract<OrthogonalCharacterCondition, { readonly kind: 'scalar-trivial' }>;
type OrthogonalQuotientSource = Pick<GSOCharacterExpression, 'specialize' | 'characterCoordinates'>;

/** Central scalar exponent, with the quotient subgroup retained as a typed congruence. */
export function projectiveOrthogonalDescent(
  row: OrthogonalJordanCharacter,
  rank: number,
  form: 'split' | 'nonsplit',
  full: boolean,
): ScalarCondition {
  const descent = orthogonalScalarDescent(row, rank, form);
  if (descent.kind !== 'scalar-trivial') {
    throw new Error('Missing orthogonal scalar character');
  }
  const weights = row.factors.map((f) => f.partition.reduce((a, b) => a + b, 0));
  let modulus = LaurentPolynomial.of(2);
  if (full) {
    weights.push(2);
    modulus = q.sub(1);
  }
  return Object.freeze({
    kind: 'scalar-trivial',
    weights: Object.freeze(weights),
    ...(descent.offset && { offset: descent.offset }),
    modulus,
  });
}

/** Keep class validation in the source evaluator and enforce the additional scalar quotient. */
export function specializeOrthogonalQuotient(
  source: OrthogonalQuotientSource,
  row: OrthogonalJordanCharacter,
  conditions: readonly OrthogonalCharacterCondition[],
  options: DeligneLusztigExpressionSpecialization,
): SpecializedOrthogonalCharacterExpression {
  const result = source.specialize(options);
  characterExponents(
    {
      character: row,
      characterCoordinates: source.characterCoordinates,
      characterConditions: conditions,
    },
    result.fieldSize,
    options,
  );
  return result;
}
