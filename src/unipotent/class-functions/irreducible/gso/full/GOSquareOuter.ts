import { immutableElement, expressionPower } from '../../../symbolic/SymbolicElementArithmetic.js';
import type {
  SymbolicElement,
  SymbolicClassCondition,
} from '../../../symbolic/SymbolicElementTypes.js';
import { outerClassData } from '../../full-orthogonal/OuterClasses.js';
import type { OddFieldData } from '../../full-orthogonal/OuterTypes.js';
import type { OrthogonalCharacterDomain } from '../../orthogonal/OrthogonalCharacterDomain.js';
import type { GOClass } from './GOInducedTypes.js';

type SquareOuterClass = Extract<GOClass, { kind: 'square-outer' }>;

/** Normalize the outer isometry and the scalar in g=c h, including on induced zero rows. */
export function squareOuterClass(
  domain: OrthogonalCharacterDomain,
  parameter: SquareOuterClass,
): {
  readonly parameter: SquareOuterClass;
  readonly conditions: readonly SymbolicClassCondition[];
  readonly elements: readonly SymbolicElement[];
  readonly isometry: OddFieldData;
} {
  const mu = immutableElement(parameter.multiplier),
    c = immutableElement(parameter.scalarRoot);
  if (mu.field.degree !== 1 || c.field.degree !== 1) {
    throw new RangeError('Square outer GO data need a base-field multiplier and scalar root');
  }
  const validator = outerClassData(domain, parameter.orthogonal);
  if (!('plus' in validator)) {
    throw new RangeError('Expected odd-field outer class data');
  }
  const normalized: SquareOuterClass = Object.freeze({
    kind: 'square-outer',
    multiplier: mu,
    scalarRoot: c,
    orthogonal: validator.parameter,
  });
  const conditions = Object.freeze([
    ...validator.conditions,
    Object.freeze({
      kind: 'equal' as const,
      left: expressionPower(c.expression, 2),
      right: mu.expression,
    }),
  ]);
  const elements = Object.freeze([mu, c, ...validator.elements]);

  return { parameter: normalized, conditions, elements, isometry: validator };
}
