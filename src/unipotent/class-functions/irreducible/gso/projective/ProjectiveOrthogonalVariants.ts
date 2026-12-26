import { q } from '../../../../../algebra/LaurentPolynomial.js';
import type { Matrix } from '../../../../../algebra/Matrix.js';
import type { RootDatum } from '../../../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../../../rootdata/RootDatumCoset.js';
import type { DeligneLusztigExpressionSpecialization } from '../../../symbolic/ExpressionTypes.js';
import { symbolicConstant } from '../../../symbolic/SymbolicElements.js';
import type {
  OrthogonalCharacterCondition,
  OrthogonalJordanCharacter,
  SpecializedOrthogonalCharacterExpression,
} from '../../orthogonal/OrthogonalCharacterTypes.js';
import { orthogonalCharacterDomain } from '../../orthogonal/OrthogonalCharacterDomain.js';
import { EvenOrthogonalSimilitudeCharacterExpression } from '../../orthogonal-variants/OrthogonalSimilitudeExpression.js';
import type { EvenOrthogonalSimilitudeIsometryClass } from '../../orthogonal-variants/OrthogonalSimilitudeTypes.js';
import type {
  EvenFieldOrthogonalOuterClass,
  OrthogonalExtension,
} from '../../full-orthogonal/OuterTypes.js';
import { GONonsquareOuterCharacterExpression } from '../full/GOOuterCharacterExpression.js';
import type {
  GONonsquareOuterCharacter,
  GONonsquareOuterClass,
  GOWeightedLineCharacter,
  GOOuterCharacter,
} from '../GSOTypes.js';
import { projectiveOrthogonalDomain } from './ProjectiveOrthogonalDomain.js';
import {
  projectiveOrthogonalDescent,
  specializeOrthogonalQuotient,
} from './ProjectiveOrthogonalDescent.js';

/** Odd-field SO classes and determinant-minus-one O classes supplied by their rational isometry data. */
export type FullOrthogonalImageClass = Exclude<
  EvenOrthogonalSimilitudeIsometryClass,
  EvenFieldOrthogonalOuterClass
>;

/** An O(q)/{±I} character with the original extension and rational class marks. */
export class FullOrthogonalImageCharacterExpression {
  readonly kind = 'o-image' as const;
  readonly group: RootDatum;
  readonly coset?: RootDatumCoset;
  /** Scalar transport at multiplier one and trivial scalar character, used internally. */
  readonly lift: EvenOrthogonalSimilitudeCharacterExpression;
  readonly character: OrthogonalJordanCharacter;
  readonly extension: OrthogonalExtension;
  readonly parameter: FullOrthogonalImageClass;
  readonly degree: EvenOrthogonalSimilitudeCharacterExpression['degree'];
  readonly characterCoordinates: EvenOrthogonalSimilitudeCharacterExpression['characterCoordinates'];
  readonly characterConditions: readonly OrthogonalCharacterCondition[];
  readonly conditions: EvenOrthogonalSimilitudeCharacterExpression['conditions'];
  readonly terms: EvenOrthogonalSimilitudeCharacterExpression['terms'];

  /** Restrict the scalar character to zero in the existing O scalar-transport formula.
   * @throws RangeError for invalid odd-field data or any inherited outer trace guard. */
  constructor(
    input: RootDatum | RootDatumCoset,
    character: OrthogonalJordanCharacter,
    parameter: FullOrthogonalImageClass,
    extension: OrthogonalExtension,
    maximumTerms?: number,
  ) {
    if (
      'characteristic' in character ||
      ('characteristic' in parameter && parameter.characteristic === 2)
    ) {
      throw new RangeError('Select odd-field O image data');
    }
    const domain = orthogonalCharacterDomain(input, { kind: 'even-orthogonal' });
    let scalarCharacter = '_scalar';
    while (character.factors.some((f) => f.character === scalarCharacter)) {
      scalarCharacter = '_' + scalarCharacter;
    }
    const unit = symbolicConstant(1);
    const source = new EvenOrthogonalSimilitudeCharacterExpression(
      { kind: 'go', specialOrthogonal: input },
      { orthogonal: character, extension, scalarCharacter },
      { orthogonal: parameter, multiplier: unit, scalarRoot: unit },
      maximumTerms,
    );
    const row = source.character.orthogonal,
      point = source.parameter.orthogonal;
    if ('characteristic' in row || point.kind === 'even-field') {
      throw new Error('Expected odd-field isometry source');
    }
    this.group = source.group;
    if (source.coset) {
      this.coset = source.coset;
    }
    this.lift = source;
    this.character = row;
    this.extension = extension;
    this.parameter = point;
    this.degree = source.degree;
    this.characterCoordinates = Object.freeze(source.characterCoordinates.slice(0, -1));
    this.characterConditions = Object.freeze([
      ...source.sources[0].characterConditions,
      projectiveOrthogonalDescent(row, domain.rank, domain.form, false),
    ]);
    this.conditions = source.conditions;
    this.terms = Object.freeze(
      source.terms.map((t) =>
        Object.freeze({
          ...t,
          theta: Object.freeze({
            ...t.theta,
            argument: Object.freeze(t.theta.argument.slice(0, -1)),
          }),
        }),
      ),
    );
    Object.freeze(this);
  }

  /** Validate the order-two central kernel and retain the source extension convention. */
  specialize(
    options: DeligneLusztigExpressionSpecialization,
  ): SpecializedOrthogonalCharacterExpression {
    return this.lift.specialize({
      ...options,
      character: [...(options.character ?? this.characterCoordinates.map(() => 0)), 0],
    });
  }
}

/** Scalar-trivial canonical GO traces on the nonsquare outer component of full rational PGO. */
export class ProjectiveOrthogonalOuterCharacterExpression<
  C extends GOOuterCharacter = GONonsquareOuterCharacter | GOWeightedLineCharacter,
> {
  readonly kind = 'adjoint-outer' as const;
  readonly group: RootDatum;
  readonly coset?: RootDatumCoset;
  /** Root order transporting the supplied adjoint datum to its vector frame. */
  readonly rootOrder: readonly number[];
  /** Integral weights of the adjoint covering map in that frame. */
  readonly coveringWeights: Matrix;
  /** Canonical GO expression from which this full rational PGO character descends. */
  readonly lift: GONonsquareOuterCharacterExpression<C>;
  readonly character: GONonsquareOuterCharacterExpression<C>['character'];
  readonly parameter: GONonsquareOuterClass;
  readonly degree: GONonsquareOuterCharacterExpression<C>['degree'];
  readonly characterCoordinates: GONonsquareOuterCharacterExpression<C>['characterCoordinates'];
  /** Source character conditions together with full rational scalar descent. */
  readonly characterConditions: readonly OrthogonalCharacterCondition[];
  readonly conditions: GONonsquareOuterCharacterExpression<C>['conditions'];
  readonly terms: GONonsquareOuterCharacterExpression<C>['terms'];

  /** Use the supplied adjoint vector fork to descend a canonical GO trace.
   * Native unipotent rows use the O extension order and preserve all rational return marks.
   * Polar rows, their duals and weighted-line rows accept Jordan classes in vector rank at least three.
   * Polar quotient fibres require ambient rank at least four.
   * Ordinary rows use the full connected scalar exponent, including fixed and spinor shifts.
   * For the other rows check 2*k_omega=0, or k_lambda+2*k_omega=0 for a weighted line.
   * @throws RangeError for a different lattice, unsupported row or incompatible class. */
  constructor(
    input: RootDatum | RootDatumCoset,
    character: C,
    parameter: GONonsquareOuterClass,
    maximumTerms?: number,
  ) {
    const domain = projectiveOrthogonalDomain(input);
    const source = new GONonsquareOuterCharacterExpression(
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
    let scalar: OrthogonalCharacterCondition;
    if (source.character.row === 'ordinary') {
      scalar = projectiveOrthogonalDescent(
        source.character.connected.orthogonal,
        domain.group.rank,
        domain.form,
        true,
      );
    } else {
      const weights = Array<number>(source.characterCoordinates.length).fill(1);
      weights[weights.length - 1] = 2;
      scalar = Object.freeze({
        kind: 'scalar-trivial',
        weights: Object.freeze(weights),
        modulus: q.sub(1),
      });
    }
    this.characterConditions = Object.freeze([...source.characterConditions, scalar]);
    this.conditions = source.conditions;
    this.terms = source.terms;
    Object.freeze(this);
  }

  /** Specialize the GO lift and enforce full scalar descent, including on a zero trace.
   * Character residues follow characterCoordinates. A weighted line precedes the multiplier.
   * @throws RangeError for a source class or character condition, or a nontrivial scalar action. */
  specialize(
    options: DeligneLusztigExpressionSpecialization,
  ): SpecializedOrthogonalCharacterExpression {
    let row: OrthogonalJordanCharacter = { factors: [] };
    if (this.character.row === 'ordinary') {
      row = this.character.connected.orthogonal;
    }
    return specializeOrthogonalQuotient(this.lift, row, this.characterConditions, options);
  }
}

/** Construct an O(q)/{±I} expression on a supplied class. Specialization enforces scalar descent.
 * @throws RangeError for incompatible isometry data or an inherited unsupported outer trace. */
export function fullOrthogonalImageCharacterExpression(
  input: RootDatum | RootDatumCoset,
  character: OrthogonalJordanCharacter,
  parameter: FullOrthogonalImageClass,
  extension: OrthogonalExtension,
  maximumTerms?: number,
): FullOrthogonalImageCharacterExpression {
  return new FullOrthogonalImageCharacterExpression(
    input,
    character,
    parameter,
    extension,
    maximumTerms,
  );
}

/** Descend an ordered ordinary GO trace or canonical line induction to full rational PGO.
 * Native unipotent rows use the same vector character index and extension as the GO source.
 * Use an adjoint even orthogonal datum. Polar rows and their duals require rank at least three.
 * Line induction with a polar quotient requires rank at least four.
 * Multiplier and line-character residues are checked for scalar descent at specialization.
 * @see GOOrdinaryCharacter
 * @see GOUnipotentCharacter
 * @see GONonsquareOuterCharacter
 * @see GOWeightedLineCharacter
 * @throws RangeError for a character outside this proved source scope or invalid class data. */
export function projectiveOrthogonalOuterCharacterExpression<C extends GOOuterCharacter>(
  input: RootDatum | RootDatumCoset,
  character: C,
  parameter: GONonsquareOuterClass,
  maximumTerms?: number,
): ProjectiveOrthogonalOuterCharacterExpression<C> {
  return new ProjectiveOrthogonalOuterCharacterExpression(
    input,
    character,
    parameter,
    maximumTerms,
  );
}
