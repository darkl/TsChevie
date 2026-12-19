import { TrialityInvolutionClass } from '../involution/TrialityInvolutionClass.js';
import { TrialityJordanClass } from '../TrialityJordanClass.js';
import type { RootDatumCoset } from '../../../../../rootdata/RootDatumCoset.js';
import { symbolicConstant, symbolicFrobenius } from '../../../symbolic/SymbolicElements.js';
import {
  elementProduct,
  immutableElement,
  thetaExpression,
} from '../../../symbolic/SymbolicElementArithmetic.js';
import type {
  SymbolicClassCondition,
  SymbolicElement,
} from '../../../symbolic/SymbolicElementTypes.js';
import type { DeligneLusztigExpressionTerm } from '../../../symbolic/ExpressionTypes.js';
import type { TrialityToralDomain } from './TrialityToralDomain.js';
import { trialityWeightValue } from '../TrialityInput.js';
import { trialityClassInput } from '../classes/TrialityClassInput.js';
import { trialityClassContributions } from '../classes/TrialityClassContributions.js';
import type { TrialityClassData } from '../classes/TrialityClassTypes.js';
import type { TrialityToralClass } from './TrialityToralTypes.js';

/** Normalized supplied class, with availability predicates separate from its character sum. */
export interface TrialityToralClassData {
  readonly parameter: TrialityToralClass;
  readonly elements: readonly SymbolicElement[];
  readonly conditions: readonly SymbolicClassCondition[];
  readonly terms: readonly DeligneLusztigExpressionTerm[];
}

/** Recover all ambient torus coordinates from a single cyclic coordinate and its Frobenius powers. */
export function trialityCyclicPoint(
  domain: TrialityToralDomain,
  input: SymbolicElement,
): readonly SymbolicElement[] {
  const element = immutableElement(input);
  if (12 % element.field.degree !== 0) {
    throw new RangeError('A Phi12 torus coordinate must lie in a subfield of F_(q^12)');
  }
  const orbit = Array.from({ length: 4 }, (_, j) => symbolicFrobenius(element, j));
  return Object.freeze(domain.inverseBasis.map((row) => trialityWeightValue(row, orbit)));
}

/** Compress the shared original-X transports into this family's cyclic character chart. */
function toralTerms(
  domain: TrialityToralDomain,
  data: TrialityClassData,
): readonly DeligneLusztigExpressionTerm[] {
  return Object.freeze(
    trialityClassContributions(domain.torus, data).map((entry) =>
      Object.freeze({
        coefficient: entry.coefficient,
        theta: thetaExpression([trialityWeightValue(domain.weight, entry.point).expression]),
      }),
    ),
  );
}

/** Reuse the complete native triality Green column, retaining both rational conventions' labels. */
export function trialityToralClassData(
  input: RootDatumCoset,
  domain: TrialityToralDomain,
  parameter: TrialityToralClass,
): TrialityToralClassData {
  if (parameter instanceof TrialityJordanClass || parameter instanceof TrialityInvolutionClass) {
    if (parameter.coset !== input) {
      throw new RangeError('The Jordan class must retain its triality owner');
    }
    // Every nonidentity Phi12 point is regular, as certified integrally by the source domain.
    // A nonidentity class with a nonempty root centralizer cannot meet this source torus.
    return Object.freeze({
      parameter,
      elements: parameter.coordinates,
      conditions: parameter.conditions,
      terms: Object.freeze([]),
    });
  }
  if (parameter.kind === 'unipotent') {
    const data = trialityClassInput(input, parameter);
    return Object.freeze({
      parameter: data.parameter,
      elements: data.coordinates,
      conditions: data.conditions,
      terms: toralTerms(domain, data),
    });
  }
  if (parameter.kind === 'phi12') {
    const element = immutableElement(parameter.element);
    const point = trialityCyclicPoint(domain, element);
    // Phi12(q)=q^4-q^2+1; keep this condition as a typed expression, not text.
    const conditions: readonly SymbolicClassCondition[] = Object.freeze([
      Object.freeze({
        kind: 'equal',
        left: elementProduct([symbolicFrobenius(element, 4), element]).expression,
        right: symbolicFrobenius(element, 2).expression,
      }),
      Object.freeze({
        kind: 'not-equal',
        left: element.expression,
        right: symbolicConstant(1).expression,
      }),
    ]);
    return Object.freeze({
      parameter: Object.freeze({ kind: 'phi12', element }),
      elements: Object.freeze([element]),
      conditions,
      terms: toralTerms(
        domain,
        trialityClassInput(input, {
          kind: 'regular-semisimple',
          torus: domain.torus,
          coordinates: point,
        }),
      ),
    });
  }
  if (parameter.kind !== 'regular-semisimple') {
    throw new RangeError(
      'Select a native unipotent class or a supplied regular semisimple torus point',
    );
  }
  const data = trialityClassInput(input, parameter);
  return Object.freeze({
    parameter: data.parameter,
    elements: data.coordinates,
    conditions: data.conditions,
    terms: toralTerms(domain, data),
  });
}
