import { symbolicConstant } from '../../symbolic/SymbolicElements.js';
import { evenCharacterArguments } from '../even-symplectic/EvenCharacterExpansion.js';
import type { EvenTorusCycle } from '../even-symplectic/EvenMixedPositions.js';
import type { OrthogonalCharacterFactor } from './OrthogonalCharacterTypes.js';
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
export function orthogonalCharacterArguments(
  factors: readonly OrthogonalCharacterFactor[],
  cycles: readonly EvenTorusCycle[],
  point: readonly SymbolicElement[],
  sources: readonly SymbolicElement[],
): readonly EigenvalueExpression[] {
  const determinants = evenCharacterArguments(factors, cycles, point, symbolicConstant(1), false);
  const constraints = sources.flatMap((s) => s.constraints);
  function fold(value: EigenvalueExpression): EigenvalueExpression {
    if (value.kind === 'power') {
      return expressionPower(fold(value.value), value.exponent);
    }
    if (value.kind === 'product') {
      return expressionProduct(value.factors.map(fold));
    }
    if (value.kind !== 'norm') {
      return value;
    }
    const base = fold(value.value);
    const norm = (v: EigenvalueExpression) => fold({ ...value, value: v });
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
  return determinants.map(fold);
}
