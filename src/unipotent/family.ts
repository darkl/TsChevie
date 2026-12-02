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
export interface UnipotentFamily<P = ValuePolynomial> {
  readonly geometricClasses: readonly UnipotentClass[];
  readonly rationalClasses: readonly (readonly [number, number])[];
  readonly columnNames: readonly string[];
  readonly greenRowNames: readonly string[];
  readonly unipotentRowNames: readonly string[];
  readonly classPartitions: Matrix;
  readonly characterPartitions: Matrix;
  readonly torusPartitions: Matrix;
  table(kind: 'green' | 'unipotent', qMod3?: 1 | 2): readonly (readonly P[])[];
  residue(field?: FiniteField): 1 | 2 | undefined;
  readonly classSizes: readonly ValuePolynomial[];
  validateField(field: FiniteField, qMod3?: 1 | 2): void;
}
