import { lcm, safeNumber } from '../../../algebra/Rational.js';
import type { DeligneLusztigExpressionTerm, EigenvalueExpression } from './ExpressionTypes.js';
import type {
  SymbolicElement,
  SymbolicElementConstraint,
  SymbolicVariable,
} from './SymbolicElementTypes.js';

/** Stable structural identity after multiplicative normalization. */
export function expressionKey(value: EigenvalueExpression): string {
  if (value.kind === 'constant') {
    return JSON.stringify([value.kind, value.value]);
  }
  if (value.kind === 'even-square-root') {
    return JSON.stringify([value.kind, expressionKey(value.value)]);
  }
  if (value.kind === 'eigenvalue') {
    return JSON.stringify([value.kind, value.name, value.degree]);
  }
  if (value.kind === 'power') {
    return JSON.stringify([value.kind, expressionKey(value.value), value.exponent]);
  }
  if (value.kind === 'frobenius') {
    return JSON.stringify([value.kind, expressionKey(value.value), value.power]);
  }
  if (value.kind === 'norm') {
    return JSON.stringify([
      value.kind,
      expressionKey(value.value),
      value.fromDegree,
      value.toDegree,
    ]);
  }
  return JSON.stringify([value.kind, value.factors.map(expressionKey).sort()]);
}

/** Ordered point identity after multiplicative and class-relation normalization. */
export function symbolicPointKey(point: readonly SymbolicElement[]): string {
  return point.map((value) => expressionKey(value.expression)).join('|');
}

/**
 * Snapshot ordered formal torus-character arguments. Coordinates retain their
 * normalized expression nodes; point ownership, grouping and cancellation stay
 * with the caller. Equal arguments at different points get separate records.
 */
export function thetaExpression(
  argument: readonly EigenvalueExpression[],
): DeligneLusztigExpressionTerm['theta'] {
  return Object.freeze({ kind: 'theta', argument: Object.freeze([...argument]) });
}

/** Collect exponents of formal atoms; zero powers and unit factors disappear. */
export function expressionProduct(factors: readonly EigenvalueExpression[]): EigenvalueExpression {
  const powers = new Map<string, { value: EigenvalueExpression; exponent: number }>();
  let sign = 1;
  const visit = (value: EigenvalueExpression, exponent: number): void => {
    if (!Number.isSafeInteger(exponent)) {
      throw new RangeError('Symbolic exponents must be safe integers');
    }
    if (exponent === 0) {
      return;
    }
    if (value.kind === 'constant') {
      if (value.value === -1 && exponent % 2 !== 0) {
        sign = -sign;
      }
    } else if (value.kind === 'power') {
      visit(value.value, exponent * value.exponent);
    } else if (value.kind === 'product') {
      for (const factor of value.factors) {
        visit(factor, exponent);
      }
    } else {
      const key = expressionKey(value);
      const power = (powers.get(key)?.exponent ?? 0) + exponent;
      if (!Number.isSafeInteger(power)) {
        throw new RangeError('Symbolic exponents exceed safe precision');
      }
      powers.set(key, { value, exponent: power });
    }
  };
  for (const factor of factors) {
    visit(factor, 1);
  }
  const result: EigenvalueExpression[] = [];
  if (sign === -1) {
    result.push(Object.freeze({ kind: 'constant', value: -1 }));
  }
  for (const { value, exponent } of powers.values()) {
    if (exponent === 1) {
      result.push(value);
    } else if (exponent !== 0) {
      result.push(Object.freeze({ kind: 'power', value, exponent }));
    }
  }
  result.sort((a, b) => expressionKey(a).localeCompare(expressionKey(b)));
  if (result.length === 0) {
    return Object.freeze({ kind: 'constant', value: 1 });
  }
  if (result.length === 1) {
    return result[0];
  }
  return Object.freeze({ kind: 'product', factors: Object.freeze(result) });
}

/** Exact integer powers, including inversion, in the same multiplicative normal form. */
export function expressionPower(
  value: EigenvalueExpression,
  exponent: number,
): EigenvalueExpression {
  return expressionProduct([Object.freeze({ kind: 'power', value, exponent })]);
}

function frozenExpression(value: EigenvalueExpression): boolean {
  if (!Object.isFrozen(value)) {
    return false;
  }
  if (value.kind === 'constant' || value.kind === 'eigenvalue') {
    return true;
  }
  if (value.kind === 'product') {
    return Object.isFrozen(value.factors) && value.factors.every(frozenExpression);
  }
  return frozenExpression(value.value);
}

function immutableExpression(value: EigenvalueExpression): EigenvalueExpression {
  if (frozenExpression(value)) {
    return value;
  }
  if (value.kind === 'constant' || value.kind === 'eigenvalue') {
    return Object.freeze({ ...value });
  }
  if (value.kind === 'product') {
    return expressionProduct(value.factors.map(immutableExpression));
  }
  return Object.freeze({ ...value, value: immutableExpression(value.value) });
}

function frozenConstraint(value: SymbolicElementConstraint): boolean {
  if (!Object.isFrozen(value)) {
    return false;
  }
  if (value.kind === 'characteristic-not') {
    return true;
  }
  return frozenExpression(value.value) && frozenExpression(value.equals);
}

function immutableConstraint(value: SymbolicElementConstraint): SymbolicElementConstraint {
  if (frozenConstraint(value)) {
    return value;
  }
  if (value.kind === 'characteristic-not') {
    return Object.freeze({ ...value });
  }
  return Object.freeze({
    ...value,
    value: immutableExpression(value.value),
    equals: immutableExpression(value.equals),
  });
}

/** Preserve factory identity while copying caller-created records into an immutable snapshot. */
export function immutableElement(value: SymbolicElement): SymbolicElement {
  if (
    Object.isFrozen(value) &&
    Object.isFrozen(value.field) &&
    frozenExpression(value.expression) &&
    Object.isFrozen(value.variables) &&
    value.variables.every(Object.isFrozen) &&
    Object.isFrozen(value.constraints) &&
    value.constraints.every(frozenConstraint)
  ) {
    return value;
  }
  return elementRecord(value.expression, value.field.degree, [value]);
}

/** Merge containing fields and assumptions without replacing a variable by a chosen generator. */
export function elementRecord(
  expression: EigenvalueExpression,
  fieldDegree: number,
  sources: readonly SymbolicElement[],
  extraVariables: readonly SymbolicVariable[] = [],
  extraConstraints: readonly SymbolicElementConstraint[] = [],
): SymbolicElement {
  const variables = new Map<string, SymbolicVariable>();
  const constraints = new Map<string, SymbolicElementConstraint>();
  for (const variable of [...sources.flatMap((source) => source.variables), ...extraVariables]) {
    const previous = variables.get(variable.name);
    if (previous !== undefined && previous.degree !== variable.degree) {
      throw new RangeError('A symbolic variable must have one declared containing field');
    }
    variables.set(variable.name, Object.freeze({ ...variable }));
  }
  for (const constraint of [
    ...sources.flatMap((source) => source.constraints),
    ...extraConstraints,
  ]) {
    const normalized = immutableConstraint(constraint);
    let key: string;
    if (normalized.kind === 'norm') {
      key = JSON.stringify([
        normalized.kind,
        expressionKey(normalized.value),
        normalized.fromDegree,
        normalized.toDegree,
        expressionKey(normalized.equals),
      ]);
    } else {
      key = JSON.stringify([normalized.kind, normalized.prime]);
    }
    constraints.set(key, normalized);
  }
  return Object.freeze({
    expression: immutableExpression(expression),
    field: Object.freeze({ degree: fieldDegree }),
    variables: Object.freeze([...variables.values()]),
    constraints: Object.freeze([...constraints.values()]),
  });
}

/** Multiply symbolic elements and retain the containing compositum field and every assumption. */
export function elementProduct(values: readonly SymbolicElement[]): SymbolicElement {
  const degree = values.reduce((value, element) => lcm(value, BigInt(element.field.degree)), 1n);
  return elementRecord(
    expressionProduct(values.map((value) => value.expression)),
    safeNumber(degree),
    values,
  );
}

/** Integer power of an element; its original assumptions remain available even after cancellation. */
export function elementPower(value: SymbolicElement, exponent: number): SymbolicElement {
  return elementRecord(expressionPower(value.expression, exponent), value.field.degree, [value]);
}

/** Apply Frobenius using field membership and a prescribed norm along a quadratic extension. */
export function frobeniusExpression(
  value: EigenvalueExpression,
  power: number,
  constraints: readonly SymbolicElementConstraint[],
): EigenvalueExpression {
  if (value.kind === 'constant' || value.kind === 'even-square-root') {
    return value;
  }
  if (value.kind === 'power') {
    return expressionPower(frobeniusExpression(value.value, power, constraints), value.exponent);
  }
  if (value.kind === 'product') {
    return expressionProduct(
      value.factors.map((factor) => frobeniusExpression(factor, power, constraints)),
    );
  }
  if (value.kind === 'frobenius') {
    if (!Number.isSafeInteger(power + value.power)) {
      throw new RangeError('Symbolic Frobenius powers exceed safe precision');
    }
    return frobeniusExpression(value.value, power + value.power, constraints);
  }
  if (value.kind === 'norm') {
    const k = ((power % value.toDegree) + value.toDegree) % value.toDegree;
    if (k === 0) {
      return value;
    }
    return Object.freeze({ kind: 'frobenius', value, power: k });
  }
  const k = ((power % value.degree) + value.degree) % value.degree;
  if (k === 0) {
    return value;
  }
  for (const constraint of constraints) {
    if (
      constraint.kind === 'norm' &&
      constraint.fromDegree === value.degree &&
      constraint.fromDegree / 2 === constraint.toDegree &&
      k >= constraint.toDegree &&
      expressionKey(constraint.value) === expressionKey(value)
    ) {
      const remainder = k - constraint.toDegree;
      return expressionProduct([
        frobeniusExpression(constraint.equals, remainder, constraints),
        expressionPower(frobeniusExpression(value, remainder, constraints), -1),
      ]);
    }
  }
  return Object.freeze({ kind: 'frobenius', value, power: k });
}

/** Retain the requested norm node unless that exact source/target norm is prescribed. */
export function elementNorm(value: SymbolicElement, toDegree: number = 1): EigenvalueExpression {
  for (const constraint of value.constraints) {
    if (
      constraint.kind === 'norm' &&
      constraint.fromDegree === value.field.degree &&
      constraint.toDegree === toDegree &&
      expressionKey(constraint.value) === expressionKey(value.expression)
    ) {
      return constraint.equals;
    }
  }
  return Object.freeze({
    kind: 'norm',
    value: value.expression,
    fromDegree: value.field.degree,
    toDegree,
  });
}
