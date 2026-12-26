import type { RootDatum } from '../../../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../../../rootdata/RootDatumCoset.js';
import type { DeligneLusztigExpressionSpecialization } from '../../../symbolic/ExpressionTypes.js';
import { orthogonalCharacterDomain } from '../../orthogonal/OrthogonalCharacterDomain.js';
import { OrthogonalCharacterExpression } from '../../orthogonal/OrthogonalCharacterExpression.js';
import type {
  OrthogonalCharacterCondition,
  OrthogonalJordanCharacter,
  OrthogonalValueParameter,
  SpecializedOrthogonalCharacterExpression,
} from '../../orthogonal/OrthogonalCharacterTypes.js';
import { GSOCharacterExpression } from '../GSOCharacterExpression.js';
import type { GSOCharacter, GSONonsquareClass, GSOSquareClass } from '../GSOTypes.js';
import { projectiveOrthogonalDomain } from './ProjectiveOrthogonalDomain.js';
import {
  projectiveOrthogonalDescent,
  specializeOrthogonalQuotient,
  ProjectiveSimilitudeExpression,
} from './ProjectiveOrthogonalDescent.js';

/** An individual character of the full rational adjoint PSO group at odd q. */
export class ProjectiveOrthogonalCharacterExpression extends ProjectiveSimilitudeExpression<GSOCharacterExpression> {
  readonly kind = 'adjoint' as const;
  /** Covering vector group in the selected rational fork. */
  readonly specialOrthogonal: RootDatum | RootDatumCoset;
  /** Square class of the multiplier on any lift of this projective class. */
  readonly multiplierClass: 'square' | 'nonsquare';

  /** Evaluate through GSO modulo its rational scalar center, retaining the original adjoint datum.
   * @throws RangeError for a different lattice, Frobenius, invalid labels or source trace guard. */
  constructor(
    input: RootDatum | RootDatumCoset,
    character: GSOCharacter,
    parameter: GSOSquareClass | GSONonsquareClass,
    maximumTerms?: number,
  ) {
    const domain = projectiveOrthogonalDomain(input);
    const source = new GSOCharacterExpression(
      domain.specialOrthogonal,
      character,
      parameter,
      maximumTerms,
    );
    super(domain, source);
    this.specialOrthogonal = domain.specialOrthogonal;
    this.multiplierClass = source.parameter.kind;
    Object.freeze(this);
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
    return specializeOrthogonalQuotient(this.lift, this.characterConditions, options);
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
