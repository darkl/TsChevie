import type { SymbolicElement, SymbolicElementOptions } from './SymbolicElementTypes.js';
import { elementRecord, frobeniusExpression } from './SymbolicElementArithmetic.js';

/**
 * Declare a nonzero variable in F_(q^fieldDegree), without choosing q or a generator.
 * Field membership is separate from exact orbit length and class regularity.
 * An optional norm along a quadratic extension is retained with its explicit
 * target degree. normToDegree defaults to 1; degree four with target two
 * records N_(4/2), including when its prescribed value lies in F_q.
 * @throws RangeError for a malformed name/field, a nonquadratic prescribed norm,
 * an invalid or missing norm target, a value outside the target field, or conflicting variables.
 * @example symbolicElement('a', {fieldDegree:2}).field.degree; // 2
 * @example
 * const a = symbolicElement('a', {fieldDegree:4, norm:symbolicConstant(1), normToDegree:2});
 * symbolicFrobenius(a,2).expression.kind; // "power"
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
  if (options.normToDegree !== undefined && options.norm === undefined) {
    throw new RangeError('A norm target requires a prescribed norm value');
  }
  if (options.norm !== undefined) {
    const target = options.normToDegree ?? 1;
    if (!Number.isSafeInteger(target) || target < 1 || degree / 2 !== target) {
      throw new RangeError('A prescribed norm must use a quadratic field extension');
    }
    const valueDegree = options.norm.field.degree;
    if (!Number.isSafeInteger(valueDegree) || valueDegree < 1 || target % valueDegree !== 0) {
      throw new RangeError('A prescribed norm value must belong to its target field');
    }
    const constraint = Object.freeze({
      kind: 'norm' as const,
      value: expression,
      fromDegree: degree,
      toDegree: target,
      equals: options.norm.expression,
    });
    return elementRecord(expression, degree, [options.norm], [variable], [constraint]);
  }
  return elementRecord(expression, degree, [], [variable]);
}

/**
 * Construct the exact multiplicative constant 1 or the primitive order-two element -1.
 * The latter records the odd-characteristic domain of the primitive order-two element.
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
 * For N_(2d/d)(a)=mu this gives F^d(a)=mu/a. Further powers retain the
 * Frobenius action on mu; an unconstrained element keeps its Frobenius nodes. Every input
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
