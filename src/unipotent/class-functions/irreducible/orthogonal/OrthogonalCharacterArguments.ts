import type { EigenvalueExpression } from '../../symbolic/ExpressionTypes.js';
import type { SymbolicElement } from '../../symbolic/SymbolicElementTypes.js';
import {
  elementNorm,
  elementRecord,
  expressionKey,
  expressionPower,
  expressionProduct,
  frobeniusExpression,
} from '../../symbolic/SymbolicElementArithmetic.js';

/**
 * Fold determinant norms using the declared field of each actual eigenvalue.
 * Keep a genuine return-field norm as a node. A point in a smaller field
 * contributes its power, and the norm distributes over products and inversion.
 */
export function orthogonalDeterminantArgument(
  value: EigenvalueExpression,
  sources: readonly SymbolicElement[],
): EigenvalueExpression {
  const constraints = sources.flatMap((s) => s.constraints);
  if (value.kind === 'power') {
    return expressionPower(orthogonalDeterminantArgument(value.value, sources), value.exponent);
  }
  if (value.kind === 'product') {
    return expressionProduct(value.factors.map((v) => orthogonalDeterminantArgument(v, sources)));
  }
  if (value.kind !== 'norm') {
    return value;
  }
  const base = orthogonalDeterminantArgument(value.value, sources);
  const norm = (v: EigenvalueExpression) =>
    orthogonalDeterminantArgument({ ...value, value: v }, sources);
  if (base.kind === 'frobenius') {
    return frobeniusExpression(norm(base.value), base.power, constraints);
  }
  if (base.kind === 'power') {
    return expressionPower(norm(base.value), base.exponent);
  }
  if (base.kind === 'product') {
    return expressionProduct(base.factors.map(norm));
  }
  if (
    expressionKey(frobeniusExpression(base, value.toDegree, constraints)) === expressionKey(base)
  ) {
    return expressionPower(base, value.fromDegree / value.toDegree);
  }
  return elementNorm(elementRecord(base, value.fromDegree, sources), value.toDegree);
}
