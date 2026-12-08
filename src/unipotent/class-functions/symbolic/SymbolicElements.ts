import type { SymbolicElement, SymbolicElementOptions } from './SymbolicElementTypes.js';
import { elementRecord, frobeniusExpression } from './SymbolicElementArithmetic.js';

/**
 * Declare a nonzero variable in F_(q^fieldDegree), without choosing q or a generator.
 * Field membership is separate from exact orbit length and class regularity.
 * An optional quadratic norm lies in F_q and is retained as an exact assumption.
 * @throws RangeError for a malformed name/field, a nonquadratic prescribed norm,
 * a norm outside F_q, or conflicting field declarations for one variable.
 * @example symbolicElement('a', {fieldDegree:2}).field.degree; // 2
 */
export function symbolicElement(name: string, options: SymbolicElementOptions): SymbolicElement {
  const degree = options.fieldDegree;
  if (
    typeof name !== 'string' ||
    !/^[\p{L}_][\p{L}\p{N}_]*$/u.test(name) ||
    !Number.isSafeInteger(degree) ||
    degree < 1
  ) {
    throw new RangeError('A symbolic element requires an identifier and a positive field degree');
  }
  const expression = Object.freeze({ kind: 'eigenvalue' as const, name, degree });
  const variable = Object.freeze({ name, degree });
  if (options.norm !== undefined) {
    if (degree !== 2 || options.norm.field.degree !== 1) {
      throw new RangeError('A prescribed quadratic norm must map degree two into F_q');
    }
    const constraint = Object.freeze({
      kind: 'norm' as const,
      value: expression,
      fromDegree: 2,
      toDegree: 1,
      equals: options.norm.expression,
    });
    return elementRecord(expression, degree, [options.norm], [variable], [constraint]);
  }
  return elementRecord(expression, degree, [], [variable]);
}

/**
 * Construct the exact multiplicative constant 1 or the primitive order-two element -1.
 * The latter records that the characteristic is odd; it is never a chosen field generator.
 * @throws RangeError for a value other than 1 or -1.
 * @example symbolicConstant(-1).expression.kind; // "constant"
 */
export function symbolicConstant(value: 1 | -1): SymbolicElement {
  if (value !== 1 && value !== -1) {
    throw new RangeError('Symbolic multiplicative constants are 1 and -1');
  }
  const expression = Object.freeze({ kind: 'constant' as const, value });
  if (value === -1) {
    return elementRecord(
      expression,
      1,
      [],
      [],
      [Object.freeze({ kind: 'characteristic-not', prime: 2 })],
    );
  }
  return elementRecord(expression, 1, []);
}

/**
 * Apply F^power to a symbolic element, using its field and norm assumptions exactly.
 * For N_(2/1)(a)=mu this gives F(a)=mu/a; norm one gives a^-1. Every input
 * variable and constraint remains in the output record, including after simplification.
 * @throws RangeError if power is not a safe integer.
 * @example symbolicFrobenius(symbolicElement('a',{fieldDegree:2}),2).expression.kind; // "eigenvalue"
 */
export function symbolicFrobenius(value: SymbolicElement, power: number = 1): SymbolicElement {
  if (!Number.isSafeInteger(power)) {
    throw new RangeError('A symbolic Frobenius power must be a safe integer');
  }
  return elementRecord(
    frobeniusExpression(value.expression, power, value.constraints),
    value.field.degree,
    [value],
  );
}
