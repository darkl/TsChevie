// Type A Green and unipotent conventions follow Chevie.jl src/Ucl.jl and
// src/tbl/weyla.jl (MIT), Copyright (c) 2025 Jean Michel and contributors.
import type { LaurentPolynomial } from '../algebra/polynomial.js';
import type { Matrix } from '../algebra/matrix.js';
import type { RootDatum } from '../rootdata/datum.js';
import { MAX_TYPE_A_DEGREE, integerPartitions, partitionStatistic } from './symmetric.js';
import { typeAValueData } from './type-a-kernel.js';

export interface UnipotentFamily {
  readonly classPartitions: Matrix;
  readonly characterPartitions: Matrix;
  readonly torusPartitions: Matrix;
  readonly dimBu: readonly number[];
  readonly classDimensions: readonly number[];
  readonly green: readonly (readonly LaurentPolynomial[])[];
  readonly unipotent: readonly (readonly LaurentPolynomial[])[];
  readonly classSizes: readonly LaurentPolynomial[];
}
export class TypeAUnipotentFamily implements UnipotentFamily {
  readonly classPartitions: Matrix;
  readonly characterPartitions: Matrix;
  readonly torusPartitions: Matrix;
  readonly dimBu: readonly number[];
  readonly classDimensions: readonly number[];
  readonly green: readonly (readonly LaurentPolynomial[])[];
  readonly unipotent: readonly (readonly LaurentPolynomial[])[];
  readonly classSizes: readonly LaurentPolynomial[];

  constructor(group: RootDatum) {
    if (group.rootLattice.quotient.torsion.length)
      throw new RangeError('Green tables currently require a connected center');
    const n = group.semisimpleRank + 1;
    if (n > MAX_TYPE_A_DEGREE)
      throw new RangeError(
        `Type A Green tables currently support degrees 2 through ${MAX_TYPE_A_DEGREE}`,
      );
    this.classPartitions = this.characterPartitions = this.torusPartitions = integerPartitions(n);
    this.dimBu = Object.freeze(this.classPartitions.map(partitionStatistic));
    this.classDimensions = Object.freeze(this.dimBu.map((b) => n * (n - 1) - 2 * b));
    const data = typeAValueData(n);
    this.green = data.green;
    this.unipotent = data.unipotent;
    this.classSizes = data.classSizes;
    Object.freeze(this);
  }
}
