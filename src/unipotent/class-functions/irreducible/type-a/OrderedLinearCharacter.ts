import type { CyclotomicHalfPolynomial } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { orderedTracePolynomial } from './OrderedTracePolynomial.js';
import { enumerationBudget } from '../../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import { CyclotomicNumber } from '../../../../algebra/CyclotomicNumber.js';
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
import {
  orderedLinearDomain,
  orderedTraceConditions,
  orderedTraceDegree,
  orderedTraceSpecialization,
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
    this.characterConditions = orderedTraceConditions(source.characterConditions, this.selection);
    this.conditions = source.conditions;
    this.determinantTwist = source.determinantTwist;
    this.degree = orderedTraceDegree(source.degree, selection.order);
    this.whittakerIntervals = linearWhittakerIntervals(source.character);
    this.components = linearTraceComponents(
      source.lift,
      this.selection,
      maximumTerms,
      source.parameter.labelPower,
    );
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

  /** Validate the same marked class and dual data as specialize, keeping the powers of q formal.
   * The field selects the Frobenius phases and the absolute-trace Gauss normalization.
   * @throws RangeError for incompatible class, self-twist or descent data. */
  polynomialValue(options: DeligneLusztigExpressionSpecialization): CyclotomicHalfPolynomial {
    return orderedTracePolynomial(this, options, 1);
  }

  /** Validate both domains, exact self-twist permutation, origin mark and any PSL descent before summing.
   * The additive character is the absolute trace, optionally scaled by the selected square class.
   * @throws RangeError for mismatched domains or an excessive exact Gauss-sum specialization. */
  specialize(options: DeligneLusztigExpressionSpecialization): SpecializedOrderedLinearCharacter {
    const { label, residues } = orderedTraceSpecialization(this, this.selection, options);
    const fieldSize = label.fieldSize;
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
      if (component.gauss) {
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
