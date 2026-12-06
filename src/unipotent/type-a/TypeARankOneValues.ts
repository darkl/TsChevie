// Rank-one conventions follow MIT Chevie.jl Ucl.jl and weyla/weylbc data.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import { freezeMatrix, type Matrix } from '../../algebra/Matrix.js';
import type { ValuePolynomial } from '../../algebra/RationalLaurentPolynomial.js';
import type { SquareRootLaurentPolynomial } from '../../algebra/SquareRootLaurentPolynomial.js';
import type { RootDatum } from '../../rootdata/RootDatum.js';
import { ClassicalBCUnipotentFamily } from '../classical/ClassicalBCProvider.js';
import type { FiniteField } from '../FiniteField.js';
import { RationalValueProvider, type UnipotentValueProvider } from '../UnipotentFamily.js';
import { typeAValueData } from './TypeAValues.js';

/**
 * A1 with disconnected center uses C1 Springer data for its extra central-character
 * Green row. Type-A partitions retain Steinberg-first unipotent ordering. The
 * shared kernels compute every scalar; this adapter changes axes and class descent.
 */
export class TypeARankOneValues extends RationalValueProvider implements UnipotentValueProvider {
  private readonly classical: ClassicalBCUnipotentFamily;
  private readonly supports: readonly number[];
  readonly rationalClasses: readonly (readonly [number, number])[];
  readonly columnNames: readonly string[];
  readonly greenRowNames: readonly string[];
  readonly unipotentRowNames: readonly string[];
  readonly classPartitions: Matrix;
  readonly characterPartitions: Matrix;
  readonly torusPartitions: Matrix;

  /** Retain type-A partitions and select the isomorphic C1 Springer input in the actual integral datum. */
  constructor(group: RootDatum, characteristic: number, partitions: Matrix) {
    super();
    this.classical = new ClassicalBCUnipotentFamily(group, characteristic, 'C');
    this.rationalClasses = this.classical.rationalClasses;
    this.columnNames = this.classical.columnNames;
    this.classPartitions = this.classical.classPartitions;
    this.characterPartitions = partitions;
    this.torusPartitions = freezeMatrix(
      this.classical.torusBipartitions.map((_, i) => {
        if (i < partitions.length) {
          return partitions[i];
        }

        return [];
      }),
    );
    this.greenRowNames = Object.freeze(
      this.torusPartitions.map((partition) => {
        if (partition.length === 0) {
          return 'cuspidal';
        }

        return partition.join('');
      }),
    );
    this.unipotentRowNames = Object.freeze(partitions.map((partition) => partition.join('')));
    this.supports = Object.freeze(
      this.classPartitions.map((partition) => {
        const index = partitions.findIndex(
          (p) => p.length === partition.length && p.every((part, i) => part === partition[i]),
        );

        if (index < 0) {
          throw new Error('Missing type-A partition for a rank-one rational class');
        }

        return index;
      }),
    );
    Object.freeze(this);
  }

  /** Rational class sizes from the same C1 Springer factorization as the Green rows. */
  get classSizes(): readonly ValuePolynomial[] {
    return this.classical.classSizes;
  }

  /** Validate the characteristic-specific C1 input before returning rational operations. */
  override rationalValues(): this {
    this.classical.rationalValues();

    return this;
  }

  /** Keep type-A unipotent rows and repeat each geometric value on its rational constituents. */
  table(kind: 'green' | 'unipotent'): readonly (readonly ValuePolynomial[])[] {
    if (kind === 'green') {
      return this.classical.table(kind);
    }

    this.classical.rationalValues();
    const degree = this.characterPartitions[0].reduce((sum, part) => sum + part, 0);
    const data = typeAValueData(degree);

    return Object.freeze(
      data.unipotent.map((row) => Object.freeze(this.supports.map((c) => row[c]))),
    );
  }

  /** Retain C1's generalized Green rows, including the rank-zero relative series and its sqrt(q) shift. */
  override squareRootTable(
    kind: 'green' | 'unipotent',
  ): readonly (readonly SquareRootLaurentPolynomial[])[] {
    if (kind === 'green') {
      return this.classical.squareRootTable(kind);
    }

    return super.squareRootTable(kind);
  }

  /** Rank-one split values have no additional residue choice within a characteristic. */
  residue(): undefined {
    return undefined;
  }

  /** Check that the field matches the characteristic-specific C1 class data. */
  validateField(field: FiniteField): void {
    this.classical.validateField(field);
  }
}
