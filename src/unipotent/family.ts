import type { Matrix } from '../algebra/matrix.js';
import type { ValuePolynomial } from '../algebra/rational-polynomial.js';
import type { FiniteField } from './field.js';

export interface UnipotentClass {
  /** A Jordan partition in type A; empty for families without partition labels. */
  readonly partition: readonly number[];
  readonly name: string;
  readonly dimension: number;
  readonly dimBu: number;
  readonly componentGroupOrder: number;
}
export interface UnipotentFamily {
  readonly geometricClasses: readonly UnipotentClass[];
  readonly rationalClasses: readonly (readonly [number, number])[];
  readonly columnNames: readonly string[];
  readonly greenRowNames: readonly string[];
  readonly unipotentRowNames: readonly string[];
  readonly classPartitions: Matrix;
  readonly characterPartitions: Matrix;
  readonly torusPartitions: Matrix;
  readonly green: readonly (readonly ValuePolynomial[])[];
  readonly unipotent: readonly (readonly ValuePolynomial[])[];
  readonly classSizes: readonly ValuePolynomial[];
  validateField(field: FiniteField): void;
}
