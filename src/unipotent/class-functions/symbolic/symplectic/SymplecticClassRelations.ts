import type { EigenvalueExpression } from '../ExpressionTypes.js';
import type { SymplecticRankTwoParameter } from '../ConstrainedExpressionTypes.js';
import type { SymbolicClassCondition, SymbolicElement } from '../SymbolicElementTypes.js';
import {
  elementNorm,
  elementProduct,
  expressionKey,
  expressionPower,
} from '../SymbolicElementArithmetic.js';
import { symbolicConstant, symbolicFrobenius } from '../SymbolicElements.js';
import {
  symbolicPowerRelationNormalizer,
  symbolicSubstitutionNormalizer,
  type SymbolicElementNormalizer,
  type SymbolicSubstitution,
} from '../SymbolicRelations.js';

/** Retain a reciprocal-pair inequality as a class condition for later specialization. */
export function unequalEigenvalues(
  left: EigenvalueExpression,
  right: EigenvalueExpression,
): SymbolicClassCondition {
  return Object.freeze({ kind: 'not-equal', left, right });
}

function isUnit(expression: EigenvalueExpression): boolean {
  return expression.kind === 'constant' && expression.value === 1;
}

/** Class assumptions and canonicalization for one connected-centralizer stratum. */
export interface CentralizerStratum {
  readonly conditions: readonly SymbolicClassCondition[];
  readonly centralizerRank: 0 | 1 | 2;
  readonly normalize: SymbolicElementNormalizer;
}

/** Reduce a self-dual eigenvalue b under b^2=mu, also allowing b=+/-1. */
export function selfDualNormalizer(
  element: SymbolicElement,
  mu: SymbolicElement,
  substitutions: readonly SymbolicSubstitution[] = [],
): SymbolicElementNormalizer {
  if (element.expression.kind === 'constant') {
    if (mu.expression.kind === 'constant' && mu.expression.value !== 1) {
      throw new RangeError('A constant scalar requires multiplier one');
    }
    return symbolicSubstitutionNormalizer([
      { value: mu.expression, equals: expressionPower(element.expression, 2) },
    ]);
  }
  return symbolicPowerRelationNormalizer(element.expression, 2, mu.expression, substitutions);
}

/**
 * The intermediate norm gives F^2(a)=mu/a. A proper orbit therefore has
 * a^2=mu and lies in F_(q^2). Its scalar and odd outside-field branches
 * retain explicit class equations, rather than changing the element's field.
 */
export function quarticStratum(
  parameter: Extract<SymplecticRankTwoParameter, { readonly stratum: 'quartic' }>,
  mu: SymbolicElement,
): CentralizerStratum {
  const a = parameter.element;
  if (a.field.degree !== 4 || expressionKey(elementNorm(a, 2)) !== expressionKey(mu.expression)) {
    throw new RangeError('The quartic stratum requires a in F_(q^4) with prescribed N_(4/2)(a)=mu');
  }
  if (parameter.relation === 'scalar') {
    return scalarStratum(parameter, mu);
  }
  if (parameter.relation === 'square-multiplier') {
    if (
      'unipotentClass' in parameter ||
      (parameter.unipotent !== undefined &&
        parameter.unipotent !== 'identity' &&
        parameter.unipotent !== 'regular')
    ) {
      throw new RangeError('The two-point quartic stratum selects identity or regular unipotence');
    }
    if (isUnit(mu.expression)) {
      throw new RangeError('An outside-field square root requires a nonsquare multiplier');
    }
    const Fa = symbolicFrobenius(a).expression;
    const minusA = elementProduct([symbolicConstant(-1), a]).expression;
    return {
      centralizerRank: 2,
      conditions: [
        Object.freeze({ kind: 'characteristic-not', prime: 2 }),
        Object.freeze({
          kind: 'equal',
          left: expressionPower(a.expression, 2),
          right: mu.expression,
        }),
        unequalEigenvalues(a.expression, Fa),
        Object.freeze({ kind: 'equal', left: Fa, right: minusA }),
      ],
      normalize: symbolicPowerRelationNormalizer(a.expression, 2, mu.expression, [
        { value: Fa, equals: minusA },
      ]),
    };
  }
  if (parameter.relation !== undefined) {
    throw new RangeError('Select a verified quartic class relation');
  }
  if ('unipotent' in parameter || 'unipotentClass' in parameter) {
    throw new RangeError('Regular quartic semisimple classes have torus centralizers');
  }
  const orbit = Array.from({ length: 4 }, (_, power) => symbolicFrobenius(a, power).expression);
  const conditions: SymbolicClassCondition[] = [];
  for (let i = 0; i < orbit.length; i++) {
    for (let j = i + 1; j < orbit.length; j++) {
      conditions.push(unequalEigenvalues(orbit[i], orbit[j]));
    }
  }
  return { conditions, centralizerRank: 0, normalize: (value) => value };
}

/** Share scalar class equations, characteristic selection and monomial reduction across tori. */
export function scalarStratum(
  parameter: Extract<SymplecticRankTwoParameter, { readonly relation: 'scalar' }>,
  mu: SymbolicElement,
): CentralizerStratum {
  const a = parameter.element;
  const square = expressionPower(a.expression, 2);
  if (parameter.unipotent !== undefined && parameter.unipotent !== 'identity') {
    throw new RangeError('Scalar unipotence requires an exact rational unipotent label');
  }
  if (parameter.stratum === 'quadratic' && a.field.degree !== 1) {
    throw new RangeError('A scalar quadratic stratum requires a in F_q');
  }
  const conditions: SymbolicClassCondition[] = [
    Object.freeze({ kind: 'equal', left: square, right: mu.expression }),
  ];
  const substitutions: SymbolicSubstitution[] = [];
  if (parameter.stratum === 'quartic') {
    const Fa = symbolicFrobenius(a).expression;
    conditions.push(Object.freeze({ kind: 'equal', left: Fa, right: a.expression }));
    substitutions.push({ value: Fa, equals: a.expression });
  }
  const selected = parameter.unipotentClass;
  if (selected !== undefined) {
    if (selected.characteristic === 0) {
      conditions.push(Object.freeze({ kind: 'characteristic-not', prime: 2 }));
    } else if (selected.characteristic === 2) {
      conditions.push(Object.freeze({ kind: 'characteristic-is', prime: 2 }));
    } else {
      throw new RangeError('Scalar unipotent classes select characteristic 0 (odd) or 2');
    }
  }
  return {
    conditions,
    centralizerRank: 2,
    normalize: selfDualNormalizer(a, mu, substitutions),
  };
}

/** Class equations for the hyperbolic quadratic chart t(a,mu)=(a,mu/F(a)). */
export function quadraticStratum(
  parameter: Extract<SymplecticRankTwoParameter, { readonly stratum: 'quadratic' }>,
  mu: SymbolicElement,
): CentralizerStratum {
  const a = parameter.element;
  const square = expressionPower(a.expression, 2);
  const identity: SymbolicElementNormalizer = (value) => value;
  if (parameter.relation === 'scalar') {
    return scalarStratum(parameter, mu);
  }
  if (a.field.degree === 1) {
    if (parameter.relation === 'square-multiplier') {
      throw new RangeError('The square-multiplier stratum requires a outside F_q');
    }
    return {
      conditions: [unequalEigenvalues(square, mu.expression)],
      centralizerRank: 1,
      normalize: identity,
    };
  }

  if (a.field.degree !== 2 || parameter.relation === 'base-field') {
    throw new RangeError(
      'The hyperbolic quadratic parameter must belong to its declared base or quadratic field',
    );
  }

  const norm = elementNorm(a);
  if (parameter.relation === 'square-multiplier') {
    if (isUnit(mu.expression)) {
      throw new RangeError(
        'An outside-field square root requires a nonsquare multiplier; multiplier one is impossible',
      );
    }
    const negativeNorm = elementProduct([symbolicConstant(-1), mu]).expression;
    if (norm.kind !== 'norm' && expressionKey(norm) !== expressionKey(negativeNorm)) {
      throw new RangeError('The square-multiplier stratum requires N(a)=-mu');
    }
    const Fa = Object.freeze({ kind: 'frobenius' as const, value: a.expression, power: 1 });
    const minusA = elementProduct([symbolicConstant(-1), a]).expression;
    return {
      centralizerRank: 2,
      conditions: [
        Object.freeze({ kind: 'characteristic-not', prime: 2 }),
        Object.freeze({ kind: 'equal', left: square, right: mu.expression }),
        unequalEigenvalues(a.expression, Fa),
        Object.freeze({
          kind: 'equal',
          left: Object.freeze({ kind: 'norm', value: a.expression, fromDegree: 2, toDegree: 1 }),
          right: negativeNorm,
        }),
      ],
      normalize: symbolicPowerRelationNormalizer(a.expression, 2, mu.expression, [
        { value: Fa, equals: minusA },
      ]),
    };
  }

  if (expressionKey(norm) === expressionKey(mu.expression)) {
    return {
      conditions: [unequalEigenvalues(square, mu.expression)],
      centralizerRank: 1,
      normalize: identity,
    };
  }

  if (parameter.unipotent === 'regular') {
    throw new RangeError(
      'A regular centralizer-unipotent branch requires the prescribed norm N(a)=mu or another verified nonregular stratum',
    );
  }
  return {
    conditions: [
      unequalEigenvalues(a.expression, symbolicFrobenius(a).expression),
      unequalEigenvalues(square, mu.expression),
      unequalEigenvalues(norm, mu.expression),
    ],
    centralizerRank: 0,
    normalize: identity,
  };
}
