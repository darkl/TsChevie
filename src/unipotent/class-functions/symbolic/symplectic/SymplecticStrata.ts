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

/** Four distinct Frobenius eigenvalues make every connected centralizer root nontrivial. */
function quarticConditions(
  parameter: Extract<SymplecticExpressionParameter, { readonly stratum: 'quartic' }>,
  mu: SymbolicElement,
): readonly SymbolicClassCondition[] {
  const a = parameter.element;
  if (a.field.degree !== 4 || expressionKey(elementNorm(a, 2)) !== expressionKey(mu.expression)) {
    throw new RangeError(
      'The regular quartic stratum requires a in F_(q^4) with prescribed N_(4/2)(a)=mu',
    );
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
  return conditions;
}

function quadraticStratum(
  parameter: Extract<SymplecticExpressionParameter, { readonly stratum: 'quadratic' }>,
  mu: SymbolicElement,
): Pick<SymplecticStratum, 'conditions' | 'centralizerRank' | 'normalize'> {
  const a = parameter.element;
  const square = expressionPower(a.expression, 2);
  const identity: SymbolicElementNormalizer = (value) => value;
  if (parameter.relation === 'scalar') {
    if (parameter.unipotent !== undefined && parameter.unipotent !== 'identity') {
      throw new RangeError('Scalar unipotence requires an exact rational unipotent label');
    }
    if (a.field.degree !== 1) {
      throw new RangeError('A scalar quadratic stratum requires a in F_q');
    }
    const conditions: SymbolicClassCondition[] = [
      Object.freeze({ kind: 'equal', left: square, right: mu.expression }),
    ];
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
    let normalize: SymbolicElementNormalizer;
    if (a.expression.kind === 'constant') {
      if (mu.expression.kind === 'constant' && mu.expression.value !== 1) {
        throw new RangeError('A constant scalar requires multiplier one');
      }
      normalize = symbolicSubstitutionNormalizer([{ value: mu.expression, equals: square }]);
    } else {
      normalize = symbolicPowerRelationNormalizer(a.expression, 2, mu.expression);
    }
    return {
      conditions,
      centralizerRank: 2,
      normalize,
    };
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
  } else if (parameter.stratum === 'regular-split') {
    const [a, b] = parameter.eigenvalues;
    if (a.field.degree !== 1 || b.field.degree !== 1) {
      throw new RangeError('The split regular eigenvalue parameters must belong to F_q');
    }
    initial = [a, b];
    elements = [a, b, mu];
    conditions = [
      different(a.expression, b.expression),
      different(elementProduct([a, b]).expression, mu.expression),
      different(expressionPower(a.expression, 2), mu.expression),
      different(expressionPower(b.expression, 2), mu.expression),
    ];
  } else if (parameter.stratum === 'quartic') {
    const a = parameter.element;
    conditions = quarticConditions(parameter, mu);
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
