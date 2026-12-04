// Stored ICC orientation follows MIT Chevie.jl src/Ucl.jl.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import { freezeMatrix } from '../algebra/Matrix.js';
import { cartanmat } from '../coxeter/CartanFamilies.js';
import type { ICCSeriesData } from './ICCTypes.js';
import { partitionName } from './PartitionNames.js';
import { freezeTypeAMatrix, typeAFactorization } from './TypeAFactorization.js';
import type { UnipotentClasses } from './UnipotentValues.js';

const cache = new Map<
  number,
  Omit<ICCSeriesData, 'classPartitions' | 'rowNames' | 'localSystems'>
>();

function typeAICCData(n: number) {
  const cached = cache.get(n);

  if (cached !== undefined) {
    return cached;
  }

  const { weyl, dimBu, X, Y, pairing } = typeAFactorization(n);
  // Xtilde = diag(q^dimBu) * P^T in the shared Green normalization.
  // Transpose while removing the row shift; do not refactor the ICC pairing.
  const scalar = freezeTypeAMatrix(X.map((_, y) => X.map((row, x) => row[y].shift(-dimBu[x]))));
  const omega = freezeTypeAMatrix(
    pairing.map((row, i) => row.map((value, j) => value.shift(-dimBu[i] - dimBu[j]))),
  );
  const dimensions = [...new Set(dimBu)].sort((a, b) => b - a);
  const blocks = Object.freeze(
    dimensions.map((b) => Object.freeze(dimBu.flatMap((value, i) => (value === b ? [i] : [])))),
  );
  let columnNames = weyl.partitions.map(partitionName);

  if (n === 1) {
    columnNames = ['Id'];
  }

  const result = Object.freeze({
    scalar,
    L: Y,
    omega,
    dimBu,
    blocks,
    columnNames: Object.freeze(columnNames),
    relativeRank: n - 1,
    relativeCartan: freezeMatrix(cartanmat('A', n - 1)),
    levi: Object.freeze([] as number[]),
  });
  cache.set(n, result);

  return result;
}

/** Principal split-A series with a torus center, including the rank-zero boundary. */
export function typeAICCProvider(uc: UnipotentClasses, series: number): ICCSeriesData {
  if (series !== 0) {
    throw new RangeError('Connected-center split type A has ICC series 0');
  }

  if (uc.group.rootLattice.quotient.torsion.length !== 0) {
    throw new RangeError('Type-A ICC tables require a torsion-free integral root quotient');
  }

  if (uc.coset?.phi.some((image, i) => image !== i)) {
    throw new RangeError('Type-A ICC tables require Frobenius to fix the roots');
  }

  const n = uc.group.semisimpleRank + 1;
  const data = typeAICCData(n);
  const classPartitions = Object.freeze(uc.classes.map((c) => c.partition));
  const classesByPartition = new Map(classPartitions.map((parts, i) => [parts.join(','), i]));
  const localSystems = Object.freeze(
    data.dimBu.map((_, i) => {
      let geometricClass = 0;

      if (n > 1) {
        const parts = typeAFactorization(n).weyl.partitions[i];
        const index = classesByPartition.get(parts.join(','));

        if (index === undefined) {
          throw new Error('Type-A ICC support is absent from the geometric classes');
        }

        geometricClass = index;
      }

      return Object.freeze([geometricClass, 0] as const);
    }),
  );

  return Object.freeze({
    ...data,
    classPartitions,
    localSystems,
    rowNames: Object.freeze(localSystems.map(([i]) => uc.classes[i].name)),
  });
}
