import type { SymplecticRankTwoParameter } from '../ConstrainedExpressionTypes.js';
import type { SymbolicClassCondition, SymbolicElement } from '../SymbolicElementTypes.js';
import {
  elementNorm,
  elementPower,
  elementProduct,
  expressionKey,
  expressionPower,
} from '../SymbolicElementArithmetic.js';
import { symbolicConstant, symbolicFrobenius } from '../SymbolicElements.js';
import type { SymbolicElementNormalizer } from '../SymbolicRelations.js';
import {
  unequalEigenvalues,
  quadraticStratum,
  quarticStratum,
  scalarStratum,
  selfDualNormalizer,
  type CentralizerStratum,
} from './SymplecticClassRelations.js';

/** Exact class assumptions and a canonical torus point in the certified C2 weight frame. */
export interface SymplecticStratum extends CentralizerStratum {
  readonly initial: readonly SymbolicElement[];
  readonly elements: readonly SymbolicElement[];
  readonly multiplier: SymbolicElement;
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
    SymplecticRankTwoParameter,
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
    unequalEigenvalues(a.expression, b.expression),
    unequalEigenvalues(elementProduct([a, b]).expression, mu.expression),
    unequalEigenvalues(expressionPower(a.expression, 2), mu.expression),
    unequalEigenvalues(expressionPower(b.expression, 2), mu.expression),
  ];
}

/** A fixed symplectic plane contributes one A1 factor, with its actual torus action. */
function fixedPairStratum(
  parameter: Extract<
    SymplecticRankTwoParameter,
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
      unequalEigenvalues(expressionPower(a.expression, 2), mu.expression),
    ],
    normalize: selfDualNormalizer(b, mu),
  };
}

/**
 * Form the q-free class conditions and starting point of a supported C2 stratum.
 * In the outside-field square-multiplier stratum, odd characteristic implies
 * F(a)=-a and N(a)=-mu; these class equalities are retained for specialization.
 * No generator or concrete field is chosen to normalize the formal Weyl orbit.
 */
export function symplecticStratum(
  parameter: SymplecticRankTwoParameter,
  similitude: boolean,
): SymplecticStratum {
  const unit = symbolicConstant(1);
  let mu = unit;
  if (parameter.stratum !== 'mixed-involution' && parameter.multiplier !== undefined) {
    mu = parameter.multiplier;
  }
  if (
    mu.field.degree !== 1 ||
    (!similitude && (mu.expression.kind !== 'constant' || mu.expression.value !== 1))
  ) {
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
