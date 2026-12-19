import { enumerationBudget } from '../../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import { CyclotomicNumber } from '../../../../algebra/CyclotomicNumber.js';
import { RationalLaurentPolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import type { ValuePolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import type { DeligneLusztigExpressionSpecialization } from '../../symbolic/ExpressionTypes.js';
import type { LinearCharacterCondition } from './LinearCharacterTypes.js';
import type { SpecialUnitaryCharacterExpression } from './UnitaryCharacterDescent.js';
import type {
  OrderedUnitaryConstituent,
  OrderedUnitaryComponent,
  OrderedUnitaryTerm,
  SpecializedOrderedUnitaryCharacter,
} from './OrderedUnitaryTypes.js';
import { linearCharacterResidues } from './LinearCharacterDomain.js';
import {
  orderedLinearDomain,
  validateLinearPermutation,
  compressedLinearResidues,
} from './LinearTraceDomain.js';
import { linearCoefficientProduct } from './LinearTraceComponents.js';
import { unitaryTraceComponents, unitaryRegularScalar } from './UnitaryTraceComponents.js';

/** One SU or PSU irreducible in the regular-datum ordering, with a certified norm-one self-twist. */
export class OrderedSpecialUnitaryCharacterExpression {
  readonly #maximumTerms: number;
  readonly source: SpecialUnitaryCharacterExpression;
  readonly selection: OrderedUnitaryConstituent;
  readonly kind: SpecialUnitaryCharacterExpression['kind'];
  readonly group: SpecialUnitaryCharacterExpression['group'];
  readonly coset: SpecialUnitaryCharacterExpression['coset'];
  readonly parameter: SpecialUnitaryCharacterExpression['parameter'];
  readonly character: SpecialUnitaryCharacterExpression['character'];
  readonly characterCoordinates: SpecialUnitaryCharacterExpression['characterCoordinates'];
  readonly characterConditions: readonly LinearCharacterCondition[];
  readonly conditions: SpecialUnitaryCharacterExpression['conditions'];
  readonly determinantTwist: SpecialUnitaryCharacterExpression['determinantTwist'];
  readonly degree: ValuePolynomial;
  readonly components: readonly OrderedUnitaryComponent[];
  readonly terms: readonly OrderedUnitaryTerm[];

  /** Build the cyclic Fourier expression using the Hermitian cut mark and the regular-datum row origin.
   * No field or character exponents are needed to construct this expression.
   * @throws RangeError for an invalid certificate, constituent index, origin or term budget. */
  constructor(
    source: SpecialUnitaryCharacterExpression,
    selection: OrderedUnitaryConstituent,
    maximumTerms: number = 100_000,
  ) {
    this.#maximumTerms = enumerationBudget(maximumTerms, 'maximumTerms');
    this.source = source;
    this.selection = orderedLinearDomain(source.character, selection);
    this.kind = source.kind;
    this.group = source.group;
    this.coset = source.coset;
    this.parameter = source.parameter;
    this.character = source.character;
    this.characterCoordinates = source.characterCoordinates;
    this.characterConditions = Object.freeze([
      ...source.characterConditions.filter((c) => c.kind !== 'determinant-stabilizer-trivial'),
      Object.freeze({
        kind: 'determinant-self-twist' as const,
        order: selection.order,
        permutation: this.selection.determinantPermutation,
      }),
    ]);
    this.conditions = source.conditions;
    this.determinantTwist = source.determinantTwist;
    let degree: RationalLaurentPolynomial;
    if (source.degree instanceof RationalLaurentPolynomial) {
      degree = source.degree;
    } else {
      degree = new RationalLaurentPolynomial(source.degree);
    }
    this.degree = new RationalLaurentPolynomial(
      degree.numerator,
      degree.denominator * BigInt(selection.order),
    );
    this.components = unitaryTraceComponents(source, this.selection, maximumTerms);
    this.terms = Object.freeze(
      this.components.flatMap((component) =>
        component.source.terms.map((term) =>
          Object.freeze({
            order: component.order,
            coefficient: linearCoefficientProduct(term.coefficient, component.coefficient),
            ...(component.regularScalar && { regularScalar: component.regularScalar }),
            theta: term.theta,
          }),
        ),
      ),
    );
    Object.freeze(this);
  }

  /** Validate the marked SU class, full signed self-twist permutation and optional PSU central descent.
   * Evaluate the signed compression and finite-field scalars with the selected additive character.
   * @throws RangeError for a failed domain, wrong origin label or an excessive exact Gauss sum. */
  specialize(options: DeligneLusztigExpressionSpecialization): SpecializedOrderedUnitaryCharacter {
    const label = this.parameter.specialize(options),
      fieldSize = label.fieldSize;
    if (fieldSize % 2n === 0n && this.selection.additiveCharacterSquareClass === -1) {
      throw new RangeError('Every additive scale in characteristic two is a square');
    }
    const { residues, stabilizer } = linearCharacterResidues(
      this.character,
      this.characterCoordinates,
      this.characterConditions,
      fieldSize,
      options.character,
      -1,
    );
    validateLinearPermutation(
      this.character,
      this.selection,
      fieldSize,
      residues,
      stabilizer.rationalOrder,
      -1,
    );
    let value = CyclotomicNumber.of(0);
    const terms: SpecializedOrderedUnitaryCharacter['terms'][number][] = [];
    for (const component of this.components) {
      const selected = compressedLinearResidues(
        this.character,
        component.coordinates,
        component.source.character.factors.map((f) => f.degree),
        fieldSize,
        residues,
        -1,
      );
      const smaller = component.source.specialize({ ...options, character: selected });
      let scalar = CyclotomicNumber.of(1);
      if (component.regularScalar) {
        scalar = unitaryRegularScalar(
          component.regularScalar,
          fieldSize,
          this.selection.additiveCharacterSquareClass ?? 1,
          this.#maximumTerms,
        );
      }
      const scale = component.coefficient.evaluate(fieldSize);
      for (const term of smaller.terms) {
        const coefficient = scale.mul(term.coefficient),
          contribution = term.theta.mul(coefficient).mul(scalar);
        value = value.add(contribution);
        terms.push(
          Object.freeze({
            order: component.order,
            coefficient,
            theta: term.theta,
            regularScalar: scalar,
            contribution,
          }),
        );
      }
    }
    return Object.freeze({
      ...label,
      value,
      degree: this.degree.evaluate(fieldSize),
      terms: Object.freeze(terms),
    });
  }
}
