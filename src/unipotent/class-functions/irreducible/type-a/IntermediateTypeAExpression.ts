import { CyclotomicHalfPolynomial } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import type { CyclotomicNumber } from '../../../../algebra/CyclotomicNumber.js';
import type { FiniteField } from '../../../../algebra/FiniteField.js';
import type { LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
import type { Matrix } from '../../../../algebra/Matrix.js';
import { gcd, safeNumber, type Rational } from '../../../../algebra/Rational.js';
import type { EigenvalueExpression } from '../../symbolic/ExpressionTypes.js';
import type {
  IntermediateTypeACharacter,
  IntermediateTypeAPoint,
  TypeACentralConditions,
  TypeARestriction,
} from './IntermediateTypeA.js';
import type { LinearCharacterCondition } from './LinearCharacterTypes.js';
import {
  additiveScale,
  orderedLinearDomain,
  orderedTraceConditions,
  orderedTraceDegree,
  powerPermutation,
  validateLinearPermutation,
} from './ordered/LinearTraceDomain.js';
import type {
  OrderedLinearComponent,
  OrderedLinearConstituent,
  OrderedLinearTerm,
} from './ordered/OrderedLinearTypes.js';
import type { OrderedUnitaryComponent, OrderedUnitaryTerm } from './ordered/OrderedUnitaryTypes.js';
import { tracePolynomials } from './ordered/OrderedTracePolynomial.js';
import { orderedTerms } from './ordered/TraceEvaluation.js';

type Source = IntermediateTypeACharacter['source'];
type Component = OrderedLinearComponent | OrderedUnitaryComponent;
type Restriction = Pick<TypeARestriction, 'fullOrder' | 'order' | 'stride' | 'degree'>;

/** The common character exp(2πi(w·t+sξ)) on the central lift (t,ξ).
 * The kernel relations use the prime-to-characteristic part of kernelOrder. */
export interface TypeACentralFactor extends TypeACentralConditions {
  readonly kind: 'central-pairing';
  /** The scalar lift must satisfy nξ = det(g) in turns. */
  readonly dimension: number;
  readonly determinant: EigenvalueExpression;
  /** Multiply ξ by 1−εq to obtain the kernel discrepancy c. */
  readonly scalarDiscrepancy: LaurentPolynomial;
  /** Finite action M on the central coordinates, with (qM−I)t = b c. */
  readonly frobenius: Matrix;
}

/** Certificate for one ordered quotient row, in the GL or GU determinant frame. */
export interface IntermediateTypeASelection extends OrderedLinearConstituent {
  /** Full rational stabilizer order h on GL or GU, before taking the quotient. */
  readonly order: number;
  /** Index in 0,…,gcd(h,n/m)−1 for the descended generator. */
  readonly index: number;
  /** Jordan-basis or Hermitian cut exponent of the fixed class origin. */
  readonly originPower: number;
  /** Relative determinant mark in the intermediate fibre. Defaults to zero. */
  readonly labelPower?: number;
}

/** Phases for a fixed ordered expression. Repeated class and additive marks must agree. */
export interface IntermediateTypeAPhases extends Omit<IntermediateTypeAPoint, 'originPower'> {
  readonly originPower?: number;
}

/** One individual character of the intermediate quotient. Multiply the sum of
 * terms by centralFactor. Each component supplies its compressed dual coordinates. */
export interface IntermediateTypeAExpression extends Restriction {
  readonly source: Source;
  readonly selection: IntermediateTypeASelection;
  readonly classIndex: IntermediateTypeACharacter['classIndex'];
  readonly conditions: Source['conditions'];
  /** These test the full translation by 1/h, including h dividing q−ε. */
  readonly characterConditions: readonly LinearCharacterCondition[];
  readonly centralFactor: TypeACentralFactor;
  readonly components: readonly Component[];
  readonly terms: readonly (OrderedLinearTerm | OrderedUnitaryTerm)[];
  /** Resolve roots of unity, preserving all polynomial powers of q and its square root.
   * @throws RangeError for incompatible phases, stabilizer, central relations or marks. */
  polynomialValue(point: IntermediateTypeAPhases): CyclotomicHalfPolynomial;
}

interface TraceDomain
  extends Pick<IntermediateTypeAExpression, 'source' | 'classIndex' | 'centralFactor'> {
  readonly step: 1 | -1;
  components(selection: OrderedLinearConstituent, labelPower: number): readonly Component[];
  validatePoint(
    point: IntermediateTypeAPhases,
    mark: number,
  ): {
    readonly field: FiniteField;
    readonly residues: readonly bigint[];
    readonly phases: ReadonlyMap<string, Rational>;
    readonly theta: CyclotomicNumber;
    readonly label: TypeARestriction;
  };
}

/** The full rational stabilizer has h dividing q−ε. Intersecting it with
 * the annihilator of K₀ therefore gives gcd(h,n/m) without choosing q. */
export function intermediateRestriction(
  source: Source,
  kernelOrder: number,
  fullOrder: number,
): Restriction {
  const quotient = source.naturalWeights.length / kernelOrder;
  const order = safeNumber(gcd(BigInt(fullOrder), BigInt(quotient)));
  return {
    fullOrder,
    order,
    stride: fullOrder / order,
    degree: orderedTraceDegree(source.degree, order),
  };
}

/** Restrict the normalized determinant intertwiner to the powers in Theorem 35.2. */
export function intermediateExpression(
  domain: TraceDomain,
  input: IntermediateTypeASelection,
): IntermediateTypeAExpression {
  const { source, step, classIndex, centralFactor } = domain;
  const full = orderedLinearDomain(source.character, input);
  const labelPower = input.labelPower ?? 0;
  const bound = classIndex.terms[classIndex.terms.length - 1].order;
  if (!Number.isSafeInteger(labelPower) || labelPower < 0 || labelPower >= bound) {
    throw new RangeError('Choose a relative determinant label in the intermediate class fibre');
  }
  const selection = Object.freeze({ ...full, labelPower });
  const restriction = intermediateRestriction(source, centralFactor.kernelOrder, full.order);
  const reduced = orderedLinearDomain(source.character, {
    ...full,
    order: restriction.order,
    determinantPermutation: powerPermutation(full.determinantPermutation, restriction.stride),
  });
  const components = domain.components(reduced, labelPower);

  return Object.freeze({
    ...restriction,
    source,
    selection,
    centralFactor,
    classIndex,
    conditions: source.conditions,
    characterConditions: orderedTraceConditions(source.characterConditions, full),
    components,
    terms: orderedTerms(components),
    polynomialValue(point: IntermediateTypeAPhases): CyclotomicHalfPolynomial {
      const { label, field, phases, residues, theta } = domain.validatePoint(point, labelPower);
      // A wrong generator can have the correct power on the quotient.
      validateLinearPermutation(source.character, full, field.q, residues, label.fullOrder, step);
      const square = additiveScale(field.q, full.additiveCharacterSquareClass);
      const origin = point.originPower ?? full.originPower;
      if (
        !Number.isSafeInteger(origin) ||
        ((origin % reduced.order) + reduced.order) % reduced.order !== reduced.originPower ||
        (point.labelPower ?? labelPower) !== labelPower ||
        (point.additiveCharacterSquareClass ?? square) !== square
      ) {
        throw new RangeError(
          'The supplied marks disagree with the ordered intermediate expression',
        );
      }
      const traces = tracePolynomials(
        components,
        source.character,
        field,
        phases,
        residues,
        step,
        square,
      );
      let value = new CyclotomicHalfPolynomial([]);
      for (const trace of traces) {
        value = value.add(trace.value);
      }
      return value.scale(theta);
    },
  });
}
