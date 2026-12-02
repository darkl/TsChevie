import type { Matrix } from '../algebra/matrix.js';
import type { ValuePolynomial } from '../algebra/rational-polynomial.js';
import type { Bipartition, ClassicalSymbol } from './classical-symbols.js';
import type { FiniteField } from './field.js';

export interface UnipotentClass {
  /** A Jordan partition in type A; empty for families without partition labels. */
  readonly partition: readonly number[];
  readonly name: string;
  readonly dimension: number;
  readonly dimBu: number;
  readonly componentGroupOrder: number;
}
export interface RationalTableProvider {
  table(kind: 'green' | 'unipotent', qMod3?: 1 | 2): readonly (readonly ValuePolynomial[])[];
}
/** Default rational-domain operation for family providers. */
export abstract class RationalValueProvider implements RationalTableProvider {
  abstract table(
    kind: 'green' | 'unipotent',
    qMod3?: 1 | 2,
  ): readonly (readonly ValuePolynomial[])[];
  rationalValues(): RationalTableProvider {
    return this;
  }
}
export interface ValueRowParameters {
  readonly rowSymbols?: readonly ClassicalSymbol[];
  readonly rowBipartitions?: readonly Bipartition[];
  /** Type D Weyl-class split indices; null for a signed-cycle parameter that does not split. */
  readonly rowDegeneracies?: readonly (0 | 1 | null)[];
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
  rowParameters?(kind: 'green' | 'unipotent'): ValueRowParameters;
  residue(field?: FiniteField): 1 | 2 | undefined;
  rationalValues(): RationalTableProvider;
  specializationCharacteristic?(field: FiniteField): number | undefined;
  readonly classSizes: readonly ValuePolynomial[];
  validateField(field: FiniteField, qMod3?: 1 | 2): void;
}
