// Type A Green and unipotent conventions follow Chevie.jl src/Ucl.jl and
// src/tbl/weyla.jl (MIT), Copyright (c) 2025 Jean Michel and contributors.
import type { LaurentPolynomial } from '../algebra/LaurentPolynomial.js';
import type { Matrix } from '../algebra/Matrix.js';
import type { RootDatum } from '../rootdata/RootDatum.js';
import { integerPartitions, partitionStatistic } from './SymmetricCharacters.js';
import { typeAValueData } from './TypeAValues.js';
import {
  RationalValueProvider,
  type UnipotentFamily,
  type UnipotentClass,
} from './UnipotentFamily.js';
import type { FiniteField } from './FiniteField.js';

/**
 * Split type A with connected center: partitions of n=semisimpleRank+1 label all axes.
 * Each class has trivial component group, dimBu=sum_i i*partition[i], and dimension 2*(N-dimBu).
 * The first character partition labels Steinberg and the last labels the trivial character.
 */
export class TypeAUnipotentFamily extends RationalValueProvider implements UnipotentFamily {
  readonly geometricClasses: readonly UnipotentClass[];
  readonly rationalClasses: readonly (readonly [number, number])[];
  readonly columnNames: readonly string[];
  readonly greenRowNames: readonly string[];
  readonly unipotentRowNames: readonly string[];
  readonly classPartitions: Matrix;
  readonly characterPartitions: Matrix;
  readonly torusPartitions: Matrix;
  readonly dimBu: readonly number[];
  readonly classDimensions: readonly number[];
  readonly green: readonly (readonly LaurentPolynomial[])[];
  readonly unipotent: readonly (readonly LaurentPolynomial[])[];
  readonly classSizes: readonly LaurentPolynomial[];

  /**
   * Select partition labels and shared-kernel values; reject torsion in X/rootLattice.
   * Changing a split central torus does not change the values or unipotent class sizes.
   */
  constructor(group: RootDatum) {
    super();
    if (group.rootLattice.quotient.torsion.length)
      throw new RangeError('Green tables currently require a connected center');
    const n = group.semisimpleRank + 1;
    this.classPartitions = this.characterPartitions = this.torusPartitions = integerPartitions(n);
    this.dimBu = Object.freeze(this.classPartitions.map(partitionStatistic));
    this.classDimensions = Object.freeze(this.dimBu.map((b) => n * (n - 1) - 2 * b));
    this.geometricClasses = Object.freeze(
      this.classPartitions.map((partition, i) =>
        Object.freeze({
          partition,
          name: partition.join(''),
          dimension: this.classDimensions[i],
          dimBu: this.dimBu[i],
          componentGroupOrder: 1,
        }),
      ),
    );
    this.rationalClasses = Object.freeze(
      this.classPartitions.map((_, i) => Object.freeze([i, 0] as const)),
    );
    this.columnNames =
      this.greenRowNames =
      this.unipotentRowNames =
        Object.freeze(this.classPartitions.map((p) => p.join('')));
    const data = typeAValueData(n);
    this.green = data.green;
    this.unipotent = data.unipotent;
    this.classSizes = data.classSizes;
    Object.freeze(this);
  }
  table(kind: 'green' | 'unipotent'): readonly (readonly LaurentPolynomial[])[] {
    return this[kind];
  }
  residue(): undefined {
    return undefined;
  }
  validateField(_field: FiniteField): void {}
}
