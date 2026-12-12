import type { EigenvalueExpression } from './ExpressionTypes.js';
import { expressionKey } from './SymbolicElementArithmetic.js';
import type { SymbolicClassCondition, SymbolicElement } from './SymbolicElementTypes.js';
import { symbolicConstant } from './SymbolicElements.js';

/**
 * The field and any norm certify the d-th return under the chosen Frobenius.
 * Excluding earlier returns makes d exact. Orbits of that period are either
 * disjoint or equal, so comparing one mark with all earlier phases suffices.
 */
export function orbitConditions(
  orbits: readonly (readonly SymbolicElement[])[],
): readonly SymbolicClassCondition[] {
  const result: SymbolicClassCondition[] = [];
  const different = (left: EigenvalueExpression, right: EigenvalueExpression): void => {
    if (expressionKey(left) === expressionKey(right)) {
      throw new RangeError('Primary marks require distinct orbits of exact period');
    }
    result.push(Object.freeze({ kind: 'not-equal', left, right }));
  };
  for (const [i, orbit] of orbits.entries()) {
    const first = orbit[0].expression;
    for (const other of orbit.slice(1)) {
      different(first, other.expression);
    }
    for (const previous of orbits.slice(0, i)) {
      if (previous.length === orbit.length) {
        for (const phase of previous) {
          different(first, phase.expression);
        }
      }
    }
  }
  return Object.freeze(result);
}

/** Keep the one equation coupling the orbits separate from their individual domains. */
export function determinantOneConditions(
  conditions: readonly SymbolicClassCondition[],
  determinant: EigenvalueExpression,
): readonly SymbolicClassCondition[] {
  const equality = Object.freeze({
    kind: 'equal' as const,
    left: determinant,
    right: symbolicConstant(1).expression,
  });
  return Object.freeze([...conditions, equality]);
}
