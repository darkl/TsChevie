import { LaurentPolynomial, q } from '../../../../../algebra/LaurentPolynomial.js';
import type { DeligneLusztigExpressionSpecialization } from '../../../symbolic/ExpressionTypes.js';
import type { RootDatum } from '../../../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../../../rootdata/RootDatumCoset.js';
import type { Matrix } from '../../../../../algebra/Matrix.js';
import { integer } from '../../../../../algebra/Rational.js';
import type { GOCharacterExpression } from '../full/GOCharacterExpression.js';
import type { GOInducedCharacterExpression } from '../full/GOInducedExpression.js';
import type { GONonsquareOuterCharacterExpression } from '../full/GOOuterCharacterExpression.js';
import type { GOOuterCharacter } from '../GSOTypes.js';
import type { ProjectiveOrthogonalDomain } from './ProjectiveOrthogonalDomain.js';
import { validateScalarCharacter } from '../../even-symplectic/EvenCharacterSpecialization.js';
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
  // The scalar product has last weight 1 on c. A similitude contributes
  // weight 2 through mu(c I)=c² and the SO image has no such coordinate.
  const weights = descent.weights.slice(0, -1);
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

/** Enforce the scalar congruence after the source has validated the rational lift.
 * All other character conditions are already checked by the source, even at zero. */
export function specializeOrthogonalQuotient(
  source: OrthogonalQuotientSource,
  conditions: readonly OrthogonalCharacterCondition[],
  options: DeligneLusztigExpressionSpecialization,
): SpecializedOrthogonalCharacterExpression {
  const result = source.specialize(options);
  const residues = options.character ?? source.characterCoordinates.map(() => 0);
  const exponents = residues.map(integer);
  for (const condition of conditions) {
    if (condition.kind === 'scalar-trivial') {
      validateScalarCharacter(condition, result.fieldSize, exponents);
    }
  }
  return result;
}

type SimilitudeLift =
  | GSOCharacterExpression
  | GOInducedCharacterExpression
  | GOCharacterExpression
  | GONonsquareOuterCharacterExpression<GOOuterCharacter>;

function fullDescent(domain: ProjectiveOrthogonalDomain, source: SimilitudeLift): ScalarCondition {
  const row = source.character;
  if ('orthogonal' in row) {
    return projectiveOrthogonalDescent(row.orthogonal, domain.group.rank, domain.form, true);
  }
  if (row.row === 'ordinary') {
    return projectiveOrthogonalDescent(
      row.connected.orthogonal,
      domain.group.rank,
      domain.form,
      true,
    );
  }
  // A singular-line scalar occurs once. The multiplier always occurs twice.
  const weights = Array<number>(source.characterCoordinates.length).fill(1);
  weights[weights.length - 1] = 2;
  return Object.freeze({
    kind: 'scalar-trivial',
    weights: Object.freeze(weights),
    modulus: q.sub(1),
  });
}

/** Common full rational scalar quotient of an odd-field GSO or GO expression.
 * The lift type preserves the row-specific degree and class metadata. */
export abstract class ProjectiveSimilitudeExpression<L extends SimilitudeLift> {
  /** Original adjoint datum in the supplied simple-root order. */
  readonly group: RootDatum;
  readonly coset?: RootDatumCoset;
  /** Simple-root order in the chosen vector fork. */
  readonly rootOrder: readonly number[];
  /** Integral matrix of the covering map in the vector frame. */
  readonly coveringWeights: Matrix;
  /** Source expression before imposing scalar descent. */
  readonly lift: L;
  /** Supplied character with its original extension or graph-orbit choice. */
  readonly character: L['character'];
  /** Rational lift in the appropriate multiplier and determinant component. */
  readonly parameter: L['parameter'];
  /** Full degree, unchanged by scalar descent. */
  readonly degree: L['degree'];
  /** Determinant coordinates, when present, followed by the multiplier. */
  readonly characterCoordinates: L['characterCoordinates'];
  /** Source character restrictions and triviality on every rational scalar. */
  readonly characterConditions: readonly OrthogonalCharacterCondition[];
  /** Rational class and eigenvalue constraints. */
  readonly conditions: L['conditions'];
  /** Nonzero terms of the exact value on the chosen lift. */
  readonly terms: L['terms'];

  protected constructor(domain: ProjectiveOrthogonalDomain, source: L) {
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
      fullDescent(domain, source),
    ]);
    this.conditions = source.conditions;
    this.terms = source.terms;
  }

  /** Evaluate a rational lift and enforce full scalar descent, including on a zero trace.
   * Supply exponents in characterCoordinates order.
   * @throws RangeError for invalid class data, dual orbits or a nontrivial scalar action. */
  specialize(
    options: DeligneLusztigExpressionSpecialization,
  ): SpecializedOrthogonalCharacterExpression {
    return specializeOrthogonalQuotient(this.lift, this.characterConditions, options);
  }
}
