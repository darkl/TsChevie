import { LaurentPolynomial, q } from '../../../../algebra/LaurentPolynomial.js';
import type { Matrix } from '../../../../algebra/Matrix.js';
import type { RootDatum } from '../../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import type { DeligneLusztigExpressionSpecialization } from '../../symbolic/ExpressionTypes.js';
import { characterExponents } from '../even-symplectic/EvenCharacterSpecialization.js';
import { orthogonalCharacterDomain } from '../orthogonal/OrthogonalCharacterDomain.js';
import { OrthogonalCharacterExpression } from '../orthogonal/OrthogonalCharacterExpression.js';
import type {
  OrthogonalCharacterCondition,
  OrthogonalJordanCharacter,
  OrthogonalValueParameter,
  SpecializedOrthogonalCharacterExpression,
} from '../orthogonal/OrthogonalCharacterTypes.js';
import { orthogonalScalarDescent } from '../orthogonal-variants/OrthogonalSimilitudeSource.js';
import { GSOCharacterExpression } from './GSOCharacterExpression.js';
import type { GSOCharacter, GSONonsquareClass, GSOSquareClass } from './GSOTypes.js';
import { projectiveOrthogonalDomain } from './ProjectiveOrthogonalDomain.js';

type ScalarCondition = Extract<OrthogonalCharacterCondition, { readonly kind: 'scalar-trivial' }>;
type Source = Pick<GSOCharacterExpression, 'specialize' | 'characterCoordinates'>;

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
  source: Source,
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

/** An individual character of the full rational adjoint PSO group at odd q. */
export class ProjectiveOrthogonalCharacterExpression {
  readonly kind = 'adjoint' as const;
  readonly group: RootDatum;
  readonly coset?: RootDatumCoset;
  readonly specialOrthogonal: RootDatum | RootDatumCoset;
  readonly rootOrder: readonly number[];
  readonly coveringWeights: Matrix;
  /** A GSO pullback with scalar-triviality imposed by characterConditions. */
  readonly lift: GSOCharacterExpression;
  readonly character: GSOCharacterExpression['character'];
  /** A marked rational lift. Equivalent scalar lifts need not have identical parameters. */
  readonly parameter: GSOCharacterExpression['parameter'];
  readonly multiplierClass: 'square' | 'nonsquare';
  readonly degree: GSOCharacterExpression['degree'];
  readonly characterCoordinates: GSOCharacterExpression['characterCoordinates'];
  readonly characterConditions: readonly OrthogonalCharacterCondition[];
  readonly conditions: GSOCharacterExpression['conditions'];
  readonly terms: GSOCharacterExpression['terms'];

  /** Evaluate through GSO modulo its rational scalar center, retaining the original adjoint datum.
   * @throws RangeError for a different lattice, Frobenius, invalid labels or source trace guard. */
  constructor(
    input: RootDatum | RootDatumCoset,
    character: GSOCharacter,
    parameter: GSOSquareClass | GSONonsquareClass,
    maximumTerms?: number,
  ) {
    const domain = projectiveOrthogonalDomain(input);
    this.group = domain.group;
    if (domain.coset) {
      this.coset = domain.coset;
    }
    this.specialOrthogonal = domain.specialOrthogonal;
    this.rootOrder = domain.rootOrder;
    this.coveringWeights = domain.coveringWeights;
    const source = new GSOCharacterExpression(
      domain.specialOrthogonal,
      character,
      parameter,
      maximumTerms,
    );
    this.lift = source;
    this.character = source.character;
    this.parameter = source.parameter;
    this.multiplierClass = source.parameter.kind;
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

  /** Validate the rational lift and full scalar descent before returning its exact value. */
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

/** An individual character on the rational image SO(q)/{±I}, supplied on an SO lift. */
export class OrthogonalImageCharacterExpression {
  readonly kind = 'so-image' as const;
  readonly group: RootDatum;
  readonly coset?: RootDatumCoset;
  readonly lift: OrthogonalCharacterExpression;
  readonly character: OrthogonalCharacterExpression['character'];
  readonly parameter: OrthogonalCharacterExpression['parameter'];
  readonly degree: OrthogonalCharacterExpression['degree'];
  readonly characterCoordinates: OrthogonalCharacterExpression['characterCoordinates'];
  readonly characterConditions: readonly OrthogonalCharacterCondition[];
  readonly conditions: OrthogonalCharacterExpression['conditions'];
  readonly terms: OrthogonalCharacterExpression['terms'];

  /** The vector datum specifies the rational image. The class must have an actual SO lift.
   * @throws RangeError for an incompatible datum, characteristic, label or source guard. */
  constructor(
    input: RootDatum | RootDatumCoset,
    character: OrthogonalJordanCharacter,
    parameter: OrthogonalValueParameter,
    maximumTerms?: number,
  ) {
    if (
      parameter.kind !== 'even-orthogonal' ||
      ('characteristic' in parameter && parameter.characteristic === 2)
    ) {
      throw new RangeError('Select an odd-field even SO image');
    }
    const domain = orthogonalCharacterDomain(input, parameter);
    const source = new OrthogonalCharacterExpression(input, character, parameter, maximumTerms);
    this.group = source.group;
    if (source.coset) {
      this.coset = source.coset;
    }
    this.lift = source;
    this.character = source.character;
    this.parameter = source.parameter;
    this.degree = source.degree;
    this.characterCoordinates = source.characterCoordinates;
    this.characterConditions = Object.freeze([
      ...source.characterConditions,
      projectiveOrthogonalDescent(source.character, domain.rank, domain.form, false),
    ]);
    this.conditions = source.conditions;
    this.terms = source.terms;
    Object.freeze(this);
  }

  /** Reject nontrivial action of −I while preserving every supplied rational SO label. */
  specialize(
    options: DeligneLusztigExpressionSpecialization,
  ): SpecializedOrthogonalCharacterExpression {
    return specializeOrthogonalQuotient(
      this.lift,
      this.character,
      this.characterConditions,
      options,
    );
  }
}

/** Evaluate a supplied full adjoint PSO character and rational class through its GSO pullback.
 * @throws RangeError when the adjoint frame or supplied source data cannot be certified. */
export function projectiveOrthogonalCharacterExpression(
  input: RootDatum | RootDatumCoset,
  character: GSOCharacter,
  parameter: GSOSquareClass | GSONonsquareClass,
  maximumTerms?: number,
): ProjectiveOrthogonalCharacterExpression {
  return new ProjectiveOrthogonalCharacterExpression(input, character, parameter, maximumTerms);
}

/** Construct an SO-image value on a supplied representative. Specialization enforces scalar descent.
 * @throws RangeError for invalid vector data, rational labels or an inherited source guard. */
export function orthogonalImageCharacterExpression(
  input: RootDatum | RootDatumCoset,
  character: OrthogonalJordanCharacter,
  parameter: OrthogonalValueParameter,
  maximumTerms?: number,
): OrthogonalImageCharacterExpression {
  return new OrthogonalImageCharacterExpression(input, character, parameter, maximumTerms);
}
