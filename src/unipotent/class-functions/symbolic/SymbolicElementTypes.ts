import type { EigenvalueExpression } from './ExpressionTypes.js';

/** One nonzero variable with a specified containing finite field; degree need not be minimal. */
export interface SymbolicVariable {
  readonly name: string;
  readonly degree: number;
}

/** An exact domain assumption, independent of class regularity or a concrete field size. */
export type SymbolicElementConstraint =
  | {
      readonly kind: 'norm';
      readonly value: EigenvalueExpression;
      readonly fromDegree: number;
      readonly toDegree: number;
      readonly equals: EigenvalueExpression;
    }
  | { readonly kind: 'characteristic-not'; readonly prime: number };

/**
 * A nonzero multiplicative element in F_(q^degree), with its variable declarations
 * and assumptions retained after arithmetic. All instances are immutable plain
 * records: a norm-one element and one with symbolic norm use this same type.
 */
export interface SymbolicElement {
  readonly expression: EigenvalueExpression;
  readonly field: { readonly degree: number };
  readonly variables: readonly SymbolicVariable[];
  readonly constraints: readonly SymbolicElementConstraint[];
}

/** Field membership and an optional prescribed norm along a quadratic field extension. */
export interface SymbolicElementOptions {
  readonly fieldDegree: number;
  /** Impose N_(fieldDegree/normToDegree)(element)=norm; the value belongs to the target field. */
  readonly norm?: SymbolicElement;
  /** Target degree over F_q, default 1. Use 2 for N_(4/2), even when norm belongs to F_q. */
  readonly normToDegree?: number;
}

/** Class-stratum conditions, kept separate from the elements' field and norm assumptions. */
export type SymbolicClassCondition =
  | {
      readonly kind: 'equal' | 'not-equal';
      readonly left: EigenvalueExpression;
      readonly right: EigenvalueExpression;
    }
  | { readonly kind: 'characteristic-not' | 'characteristic-is'; readonly prime: number };
