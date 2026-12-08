import { lcm, safeNumber } from '../../../algebra/Rational.js';
import type { EigenvalueExpression } from './ExpressionTypes.js';
import type {
  SymbolicElement,
  SymbolicElementConstraint,
  SymbolicVariable,
} from './SymbolicElementTypes.js';

/** Stable structural identity after multiplicative normalization. */
export function expressionKey(value: EigenvalueExpression): string {
  return JSON.stringify(value);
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
    constraints.set(JSON.stringify(constraint), constraint);
  }
  return Object.freeze({
    expression,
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

/** Apply Frobenius using field membership and prescribed quadratic norms. */
export function frobeniusExpression(
  value: EigenvalueExpression,
  power: number,
  constraints: readonly SymbolicElementConstraint[],
): EigenvalueExpression {
  if (value.kind === 'constant') {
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
      constraint.fromDegree === 2 &&
      constraint.toDegree === 1 &&
      expressionKey(constraint.value) === expressionKey(value)
    ) {
      return expressionProduct([constraint.equals, expressionPower(value, -1)]);
    }
  }
  return Object.freeze({ kind: 'frobenius', value, power: k });
}

/** Retain the norm node unless the exact norm is already one of the assumptions. */
export function elementNorm(value: SymbolicElement): EigenvalueExpression {
  for (const constraint of value.constraints) {
    if (
      constraint.kind === 'norm' &&
      expressionKey(constraint.value) === expressionKey(value.expression)
    ) {
      return constraint.equals;
    }
  }
  return Object.freeze({
    kind: 'norm',
    value: value.expression,
    fromDegree: value.field.degree,
    toDegree: 1,
  });
}
