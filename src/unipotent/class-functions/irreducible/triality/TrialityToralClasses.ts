import { TrialityInvolutionClass } from './involution/TrialityInvolutionClass.js';
import { TrialityJordanClass } from './TrialityJordanClass.js';
import { LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
import type { Matrix } from '../../../../algebra/Matrix.js';
import { equalMatrices, multiply } from '../../../../algebra/Matrix.js';
import type { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import { trialityCosetClass } from '../../../levi/shared/TrialityLevi.js';
import { greenTable, unipotentClasses } from '../../../green/ValueTables.js';
import { symbolicConstant, symbolicFrobenius } from '../../symbolic/SymbolicElements.js';
import {
  elementProduct,
  elementPower as symbolicPower,
  immutableElement,
  thetaExpression,
} from '../../symbolic/SymbolicElementArithmetic.js';
import type {
  SymbolicClassCondition,
  SymbolicElement,
} from '../../symbolic/SymbolicElementTypes.js';
import type { DeligneLusztigExpressionTerm } from '../../symbolic/ExpressionTypes.js';
import { ownedTrialityTorus, type TrialityToralDomain } from './TrialityToralDomain.js';
import type { TrialityToralClass } from './TrialityToralTypes.js';

/** Normalized supplied class, with availability predicates separate from its character sum. */
export interface TrialityToralClassData {
  readonly parameter: TrialityToralClass;
  readonly elements: readonly SymbolicElement[];
  readonly conditions: readonly SymbolicClassCondition[];
  readonly terms: readonly DeligneLusztigExpressionTerm[];
}

/** Evaluate an actual integral X weight on a symbolic point in the unchanged torus basis. */
function weightValue(
  weight: readonly number[],
  point: readonly SymbolicElement[],
): SymbolicElement {
  return elementProduct(point.map((element, i) => symbolicPower(element, weight[i])));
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
  return Object.freeze(domain.inverseBasis.map((row) => weightValue(row, orbit)));
}

function regularPointConditions(
  input: RootDatumCoset,
  F: Matrix,
  point: readonly SymbolicElement[],
): SymbolicClassCondition[] {
  const conditions: SymbolicClassCondition[] = [];
  for (const [i, row] of F.entries()) {
    conditions.push(
      Object.freeze({
        kind: 'equal',
        left: symbolicFrobenius(weightValue(row, point), 1).expression,
        right: point[i].expression,
      }),
    );
  }
  for (const root of input.W.roots.slice(0, input.W.N)) {
    conditions.push(
      Object.freeze({
        kind: 'not-equal',
        left: weightValue(root, point).expression,
        right: symbolicConstant(1).expression,
      }),
    );
  }
  return conditions;
}

/** Construct a regular-semisimple class by exact rational Weyl conjugators between its two tori. */
function regularTerms(
  domain: TrialityToralDomain,
  F: Matrix,
  point: readonly SymbolicElement[],
): readonly DeligneLusztigExpressionTerm[] {
  const actions = domain.weylActions.filter((action) =>
    equalMatrices(multiply(domain.torus.F, action), multiply(action, F)),
  );
  return Object.freeze(
    actions.map((action) =>
      Object.freeze({
        coefficient: LaurentPolynomial.of(1),
        theta: thetaExpression([
          weightValue(multiply([domain.weight], action)[0], point).expression,
        ]),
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
    const table = greenTable(unipotentClasses(input, parameter.characteristic));
    const index = table.columnNames.indexOf(parameter.label);
    if (index < 0) {
      throw new RangeError('Unknown native rational triality unipotent label');
    }
    const row = trialityCosetClass(input.W, domain.torus.F);
    const value = table.scalar[row][index];
    if (!(value instanceof LaurentPolynomial)) {
      throw new Error('The Phi12 triality Green row must have integral polynomial coefficients');
    }
    let characteristic: SymbolicClassCondition;
    if (parameter.characteristic === 0) {
      characteristic = Object.freeze({ kind: 'characteristic-not', prime: 2 });
    } else {
      characteristic = Object.freeze({
        kind: 'characteristic-is',
        prime: parameter.characteristic,
      });
    }
    return Object.freeze({
      parameter: Object.freeze({ ...parameter }),
      elements: Object.freeze([]),
      conditions: Object.freeze([characteristic]),
      terms: Object.freeze([
        Object.freeze({
          coefficient: value,
          theta: thetaExpression([symbolicConstant(1).expression]),
        }),
      ]),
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
      terms: regularTerms(domain, domain.torus.F, point),
    });
  }
  if (parameter.kind !== 'regular-semisimple') {
    throw new RangeError(
      'Select a native unipotent class or a supplied regular semisimple torus point',
    );
  }
  ownedTrialityTorus(input, parameter.torus);
  if (parameter.coordinates.length !== input.W.rank) {
    throw new RangeError('A triality torus point needs every original X coordinate');
  }
  const point = Object.freeze(parameter.coordinates.map(immutableElement));
  return Object.freeze({
    parameter: Object.freeze({ ...parameter, coordinates: point }),
    elements: point,
    conditions: Object.freeze(regularPointConditions(input, parameter.torus.F, point)),
    terms: regularTerms(domain, parameter.torus.F, point),
  });
}
