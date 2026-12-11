import type { EigenvalueExpression } from '../ExpressionTypes.js';
import type { SymplecticExpressionParameter } from '../ConstrainedExpressionTypes.js';
import type { SymbolicClassCondition, SymbolicElement } from '../SymbolicElementTypes.js';
import {
  elementNorm,
  elementPower,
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

/** Exact class assumptions and a canonical torus point in the certified C2 weight frame. */
export interface SymplecticStratum {
  readonly initial: readonly SymbolicElement[];
  readonly elements: readonly SymbolicElement[];
  readonly conditions: readonly SymbolicClassCondition[];
  readonly multiplier: SymbolicElement;
  readonly centralizerRank: 0 | 1 | 2;
  readonly normalize: SymbolicElementNormalizer;
}

function different(
  left: EigenvalueExpression,
  right: EigenvalueExpression,
): SymbolicClassCondition {
  return Object.freeze({ kind: 'not-equal', left, right });
}

function isUnit(expression: EigenvalueExpression): boolean {
  return expression.kind === 'constant' && expression.value === 1;
}

/** Require a split reciprocal-pair representative in the base field. */
function requireBaseField(element: SymbolicElement): void {
  if (element.field.degree !== 1) {
    throw new RangeError('A split or self-dual eigenvalue must belong to the base field F_q');
  }
}

/** A negative one-cycle retains its containing field and prescribed norm. */
function requireQuadraticNorm(element: SymbolicElement, mu: SymbolicElement): void {
  if (
    element.field.degree !== 2 ||
    expressionKey(elementNorm(element)) !== expressionKey(mu.expression)
  ) {
    throw new RangeError('Quadratic norm parameters require prescribed N_(2/1)=mu');
  }
}

/** Disjoint reciprocal pairs have the same class guards for all split/norm combinations. */
function regularPairConditions(
  parameter: Extract<
    SymplecticExpressionParameter,
    { readonly eigenvalues: readonly [SymbolicElement, SymbolicElement] }
  >,
  mu: SymbolicElement,
): readonly SymbolicClassCondition[] {
  const [a, b] = parameter.eigenvalues;
  if (parameter.stratum === 'regular-split') {
    requireBaseField(a);
    requireBaseField(b);
  } else if (parameter.stratum === 'regular-norm') {
    requireQuadraticNorm(a, mu);
    requireQuadraticNorm(b, mu);
  } else {
    requireBaseField(a);
    requireQuadraticNorm(b, mu);
  }
  if ('unipotent' in parameter || 'unipotentClass' in parameter) {
    throw new RangeError('Regular reciprocal-pair classes have torus centralizers');
  }
  return [
    different(a.expression, b.expression),
    different(elementProduct([a, b]).expression, mu.expression),
    different(expressionPower(a.expression, 2), mu.expression),
    different(expressionPower(b.expression, 2), mu.expression),
  ];
}

type CentralizerStratum = Pick<SymplecticStratum, 'conditions' | 'centralizerRank' | 'normalize'>;

/** Reduce a self-dual eigenvalue b under b^2=mu, also allowing b=+/-1. */
function selfDualNormalizer(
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

/** A fixed symplectic plane contributes one A1 factor, with its actual torus action. */
function fixedPairStratum(
  parameter: Extract<
    SymplecticExpressionParameter,
    { readonly stratum: 'fixed-norm' | 'fixed-split' }
  >,
  mu: SymbolicElement,
): CentralizerStratum {
  const a = parameter.element;
  const b = parameter.fixed;
  if (parameter.stratum === 'fixed-split') {
    requireBaseField(a);
  } else {
    requireQuadraticNorm(a, mu);
  }
  requireBaseField(b);
  if (
    'unipotentClass' in parameter ||
    (parameter.unipotent !== undefined &&
      parameter.unipotent !== 'identity' &&
      parameter.unipotent !== 'regular')
  ) {
    throw new RangeError('A fixed reciprocal pair selects identity or regular unipotence');
  }
  return {
    centralizerRank: 1,
    conditions: [
      Object.freeze({
        kind: 'equal',
        left: expressionPower(b.expression, 2),
        right: mu.expression,
      }),
      different(expressionPower(a.expression, 2), mu.expression),
    ],
    normalize: selfDualNormalizer(b, mu),
  };
}

/**
 * The intermediate norm gives F^2(a)=mu/a. A proper orbit therefore has
 * a^2=mu and lies in F_(q^2). Its scalar and odd outside-field branches
 * retain explicit class equations, rather than changing the element's field.
 */
function quarticStratum(
  parameter: Extract<SymplecticExpressionParameter, { readonly stratum: 'quartic' }>,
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
        different(a.expression, Fa),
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
      conditions.push(different(orbit[i], orbit[j]));
    }
  }
  return { conditions, centralizerRank: 0, normalize: (value) => value };
}

/** Share scalar class equations, characteristic selection and monomial reduction across tori. */
function scalarStratum(
  parameter: Extract<SymplecticExpressionParameter, { readonly relation: 'scalar' }>,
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

function quadraticStratum(
  parameter: Extract<SymplecticExpressionParameter, { readonly stratum: 'quadratic' }>,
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
      conditions: [different(square, mu.expression)],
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
        different(a.expression, Fa),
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
      conditions: [different(square, mu.expression)],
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
      different(a.expression, symbolicFrobenius(a).expression),
      different(square, mu.expression),
      different(norm, mu.expression),
    ],
    centralizerRank: 0,
    normalize: identity,
  };
}

/**
 * Form the q-free class conditions and starting point of a supported C2 stratum.
 * In the outside-field square-multiplier stratum, odd characteristic implies
 * F(a)=-a and N(a)=-mu; these class equalities are retained for specialization.
 * No generator or concrete field is chosen to normalize the formal Weyl orbit.
 */
export function symplecticStratum(
  parameter: SymplecticExpressionParameter,
  similitude: boolean,
): SymplecticStratum {
  const unit = symbolicConstant(1);
  let mu = unit;
  if (parameter.stratum !== 'mixed-involution' && parameter.multiplier !== undefined) {
    mu = parameter.multiplier;
  }
  if (mu.field.degree !== 1 || (!similitude && !isUnit(mu.expression))) {
    throw new RangeError('The multiplier lies in F_q; Sp requires multiplier one');
  }

  let initial: readonly SymbolicElement[];
  let elements: readonly SymbolicElement[];
  let conditions: readonly SymbolicClassCondition[];
  let centralizerRank: 0 | 1 | 2 = 0;
  let normalize: SymbolicElementNormalizer = (value) => value;
  if (parameter.stratum === 'mixed-involution') {
    const minus = symbolicConstant(-1);
    initial = [minus, unit];
    elements = [minus, unit];
    conditions = [Object.freeze({ kind: 'characteristic-not', prime: 2 })];
    centralizerRank = 2;
  } else if ('eigenvalues' in parameter) {
    const [a, b] = parameter.eigenvalues;
    initial = [a, b];
    elements = [a, b, mu];
    conditions = regularPairConditions(parameter, mu);
  } else if (parameter.stratum === 'fixed-norm' || parameter.stratum === 'fixed-split') {
    const data = fixedPairStratum(parameter, mu);
    initial = [parameter.element, parameter.fixed];
    elements = [parameter.element, parameter.fixed, mu];
    conditions = data.conditions;
    centralizerRank = data.centralizerRank;
    normalize = data.normalize;
  } else if (parameter.stratum === 'self-dual-pair') {
    const a = parameter.element;
    let data: CentralizerStratum;
    if (a.field.degree === 1) {
      data = scalarStratum(
        {
          kind: 'symplectic',
          stratum: 'quadratic',
          element: a,
          multiplier: mu,
          relation: 'scalar',
        },
        mu,
      );
      conditions = [Object.freeze({ kind: 'characteristic-not', prime: 2 }), ...data.conditions];
    } else if (a.field.degree === 2) {
      data = quadraticStratum(
        {
          kind: 'symplectic',
          stratum: 'quadratic',
          element: a,
          multiplier: mu,
          relation: 'square-multiplier',
        },
        mu,
      );
      conditions = data.conditions;
    } else {
      throw new RangeError('A self-dual pair uses a base-field or quadratic element');
    }
    initial = [a, elementProduct([symbolicConstant(-1), a])];
    elements = [a, mu];
    centralizerRank = 2;
    normalize = data.normalize;
  } else if (parameter.stratum === 'quartic') {
    const a = parameter.element;
    const data = quarticStratum(parameter, mu);
    conditions = data.conditions;
    centralizerRank = data.centralizerRank;
    normalize = data.normalize;
    initial = [a, symbolicFrobenius(a)];
    elements = [a, mu];
  } else {
    const a = parameter.element;
    const data = quadraticStratum(parameter, mu);
    initial = [a, elementProduct([mu, elementPower(symbolicFrobenius(a), -1)])];
    elements = [a, mu];
    conditions = data.conditions;
    centralizerRank = data.centralizerRank;
    normalize = data.normalize;
  }

  if (similitude) {
    initial = [...initial, mu];
  }
  return Object.freeze({
    initial: Object.freeze(initial),
    elements: Object.freeze(elements),
    conditions: Object.freeze(conditions),
    multiplier: mu,
    centralizerRank,
    normalize,
  });
}
