import { enumerationBudget } from '../../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import { CyclotomicNumber } from '../../../../algebra/CyclotomicNumber.js';
import { RationalLaurentPolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import type { ValuePolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import type { DeligneLusztigExpressionSpecialization } from '../../symbolic/ExpressionTypes.js';
import type { LinearCharacterCondition } from './LinearCharacterTypes.js';
import type { SpecialLinearCharacterExpression } from './LinearCharacterDescent.js';
import type {
  OrderedLinearConstituent,
  OrderedLinearComponent,
  OrderedLinearTerm,
  SpecializedOrderedLinearCharacter,
} from './OrderedLinearTypes.js';
import { linearCharacterResidues } from './LinearCharacterDomain.js';
import {
  orderedLinearDomain,
  validateLinearPermutation,
  compressedLinearResidues,
} from './LinearTraceDomain.js';
import { linearGaussProduct } from './LinearTraceGauss.js';
import {
  linearCoefficientProduct,
  linearTraceComponents,
  linearWhittakerIntervals,
} from './LinearTraceComponents.js';

/** An individual split SL or PSL row with explicit Whittaker and determinant-origin conventions. */
export class OrderedSpecialLinearCharacterExpression {
  readonly #maximumTerms: number;
  readonly source: SpecialLinearCharacterExpression;
  readonly selection: OrderedLinearConstituent;
  readonly kind: SpecialLinearCharacterExpression['kind'];
  readonly group: SpecialLinearCharacterExpression['group'];
  readonly coset: SpecialLinearCharacterExpression['coset'];
  readonly parameter: SpecialLinearCharacterExpression['parameter'];
  readonly character: SpecialLinearCharacterExpression['character'];
  readonly characterCoordinates: SpecialLinearCharacterExpression['characterCoordinates'];
  readonly characterConditions: readonly LinearCharacterCondition[];
  readonly conditions: SpecialLinearCharacterExpression['conditions'];
  readonly determinantTwist: SpecialLinearCharacterExpression['determinantTwist'];
  readonly degree: ValuePolynomial;
  readonly whittakerIntervals: readonly number[];
  readonly components: readonly OrderedLinearComponent[];
  readonly terms: readonly OrderedLinearTerm[];

  /** Build a q-free divisor formula using a certificate for translation by the generating self-twist.
   * The origin exponent is the determinant of a Jordan basis for the actual unipotent part.
   * @throws RangeError for invalid index, permutation, Frobenius compatibility or a term budget overflow. */
  constructor(
    source: SpecialLinearCharacterExpression,
    selection: OrderedLinearConstituent,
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
    this.whittakerIntervals = linearWhittakerIntervals(source.character);
    this.components = linearTraceComponents(source, this.selection, maximumTerms);
    this.terms = Object.freeze(
      this.components.flatMap((component) =>
        component.source.terms.map((term) =>
          Object.freeze({
            order: component.order,
            coefficient: linearCoefficientProduct(term.coefficient, component.coefficient),
            ...(component.gauss && { gauss: component.gauss }),
            theta: term.theta,
          }),
        ),
      ),
    );
    Object.freeze(this);
  }

  /** Validate both domains, exact self-twist permutation, origin mark and any PSL descent before summing.
   * The additive character is the absolute trace, optionally scaled by the selected square class.
   * @throws RangeError for mismatched domains or an excessive exact Gauss-sum specialization. */
  specialize(options: DeligneLusztigExpressionSpecialization): SpecializedOrderedLinearCharacter {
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
    );
    validateLinearPermutation(
      this.character,
      this.selection,
      fieldSize,
      residues,
      stabilizer.rationalOrder,
    );
    let value = CyclotomicNumber.of(0);
    const terms: SpecializedOrderedLinearCharacter['terms'][number][] = [];
    for (const component of this.components) {
      const selected = compressedLinearResidues(
        this.character,
        component.coordinates,
        component.source.character.factors.map((f) => f.degree),
        fieldSize,
        residues,
      );
      const smaller = component.source.specialize({ ...options, character: selected });
      let gauss = CyclotomicNumber.of(1);
      if (component.gauss && !component.coefficient.isZero) {
        gauss = linearGaussProduct(
          fieldSize,
          component.gauss.order,
          component.gauss.power,
          this.selection.additiveCharacterSquareClass ?? 1,
          this.#maximumTerms,
        );
      }
      const scale = component.coefficient.evaluate(fieldSize);
      for (const term of smaller.terms) {
        const coefficient = scale.mul(term.coefficient);
        const contribution = term.theta.mul(coefficient).mul(gauss);
        value = value.add(contribution);
        terms.push(
          Object.freeze({
            order: component.order,
            coefficient,
            theta: term.theta,
            gauss,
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
