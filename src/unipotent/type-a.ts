// Type A1 Green and unipotent conventions follow Chevie.jl src/Ucl.jl and
// src/tbl/weyla.jl (MIT), Copyright (c) 2025 Jean Michel and contributors.
// Values are computed from the defining rank-one formulas, with no table transplant.
import { ONE, ZERO, q, type LaurentPolynomial } from '../algebra/polynomial.js';
import type { Matrix } from '../algebra/matrix.js';
import type { RootDatum } from '../rootdata/datum.js';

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
  readonly classPartitions = [[1, 1], [2]];
  readonly characterPartitions = [[1, 1], [2]];
  readonly torusPartitions = [[1, 1], [2]];
  readonly dimBu = [1, 0];
  readonly classDimensions = [0, 2];
  readonly green = [
    [q.add(1), ONE],
    [ONE.sub(q), ONE],
  ];
  readonly unipotent = [
    [q, ZERO],
    [ONE, ONE],
  ];
  readonly classSizes = [ONE, q.pow(2).sub(1)];

  constructor(group: RootDatum) {
    if (group.rootLattice.quotient.torsion.length)
      throw new RangeError('Green tables currently require a connected center');
    if (group.semisimpleRank !== 1)
      throw new RangeError('Green tables currently support split type A1');
  }
}
