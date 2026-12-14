import type { EigenvalueExpression } from './ExpressionTypes.js';
import type { SymbolicElement } from './SymbolicElementTypes.js';
import {
  elementRecord,
  expressionKey,
  expressionPower,
  expressionProduct,
} from './SymbolicElementArithmetic.js';

/** Canonicalize an element under explicitly declared class relations. */
export type SymbolicElementNormalizer = (value: SymbolicElement) => SymbolicElement;

/** One oriented substitution, such as F(a)=-a on an odd quadratic class stratum. */
export interface SymbolicSubstitution {
  readonly value: EigenvalueExpression;
  readonly equals: EigenvalueExpression;
}

/**
 * Apply oriented class equalities to formal atoms, preserving every variable
 * declaration and domain assumption. Multiplicative expressions are normalized
 * after substitution; replacements are applied once to avoid circular rules.
 */
export function symbolicSubstitutionNormalizer(
  substitutions: readonly SymbolicSubstitution[],
): SymbolicElementNormalizer {
  const replacements = new Map(
    substitutions.map((item) => [expressionKey(item.value), item.equals]),
  );
  const substitute = (value: EigenvalueExpression): EigenvalueExpression => {
    const replacement = replacements.get(expressionKey(value));
    if (replacement !== undefined) {
      return replacement;
    }
    if (value.kind === 'product') {
      return expressionProduct(value.factors.map(substitute));
    }
    if (value.kind === 'power') {
      return expressionPower(substitute(value.value), value.exponent);
    }
    if (value.kind === 'frobenius' || value.kind === 'norm' || value.kind === 'even-square-root') {
      return Object.freeze({ ...value, value: substitute(value.value) });
    }
    return value;
  };
  return (value) => elementRecord(substitute(value.expression), value.field.degree, [value]);
}

/**
 * Reduce monomials modulo one named-variable relation a^d=b, retaining b as a
 * formal expression. The exponent of a is reduced to [0,d); negative powers
 * use Euclidean division too. Substitutions act first, so F(a)=-a can accompany
 * a^2=mu. This reduction changes no field declarations or domain assumptions:
 * the caller must expose and validate the class relations separately.
 * @throws RangeError for a non-variable base or a nonpositive/nonintegral exponent.
 */
export function symbolicPowerRelationNormalizer(
  variable: EigenvalueExpression,
  exponent: number,
  equals: EigenvalueExpression,
  substitutions: readonly SymbolicSubstitution[] = [],
): SymbolicElementNormalizer {
  if (variable.kind !== 'eigenvalue' || !Number.isSafeInteger(exponent) || exponent < 1) {
    throw new RangeError(
      'A symbolic power relation needs a named variable and a positive exponent',
    );
  }

  const variableKey = expressionKey(variable);
  const substitute = symbolicSubstitutionNormalizer(substitutions);

  return (value) => {
    const substituted = substitute(value).expression;
    let factors = [substituted];
    if (substituted.kind === 'product') {
      factors = [...substituted.factors];
    }

    let power = 0;
    const remaining: EigenvalueExpression[] = [];
    for (const factor of factors) {
      if (expressionKey(factor) === variableKey) {
        power++;
      } else if (factor.kind === 'power' && expressionKey(factor.value) === variableKey) {
        power += factor.exponent;
      } else {
        remaining.push(factor);
      }
    }

    const quotient = Math.floor(power / exponent);
    const remainder = power - quotient * exponent;
    remaining.push(expressionPower(variable, remainder), expressionPower(equals, quotient));
    return elementRecord(expressionProduct(remaining), value.field.degree, [value]);
  };
}
