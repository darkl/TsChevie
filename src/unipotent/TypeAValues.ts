// Lusztig–Shoji factorization follows the MIT Chevie.jl ICCTable construction
// and GenLinearAlgebra.jl bigcell_decomposition. Copyright (c) 2025 Jean Michel
// and contributors; see LICENSES. The type A character data are computed independently.
import { ONE, q, type LaurentPolynomial } from '../algebra/LaurentPolynomial.js';
import {
  RationalLaurentPolynomial,
  type ValuePolynomial,
} from '../algebra/RationalLaurentPolynomial.js';
import { greenFactorization, greenPairing, transformGreenRows } from './GreenKernel.js';
import { partitionStatistic, symmetricCharacterData } from './SymmetricCharacters.js';

export interface TypeAValueData {
  readonly green: readonly (readonly LaurentPolynomial[])[];
  readonly unipotent: readonly (readonly LaurentPolynomial[])[];
  readonly classSizes: readonly LaurentPolynomial[];
}

function freezeRows(rows: LaurentPolynomial[][]): readonly (readonly LaurentPolynomial[])[] {
  return Object.freeze(rows.map((row) => Object.freeze(row)));
}

const cache = new Map<number, TypeAValueData>();

/**
 * Compute all type A values for degree n using symmetric-group characters and the shared kernel.
 * The graded-regular value on cycle type lambda is prod_{i=1}^n(q^i-1)/prod_j(q^lambda_j-1).
 * Thus Omega requires no stored fake-degree table. Set N=n*(n-1)/2, pairing exponent N,
 * and degree bound 2*N. Trivial component groups make Y diagonal with the class sizes;
 * X gives unipotent values, and the transposed Weyl character table gives Green rows.
 */
export function typeAValueData(n: number): TypeAValueData {
  const cached = cache.get(n);

  if (cached) {
    return cached;
  }

  const data = symmetricCharacterData(n),
    partitions = data.partitions;
  const b = partitions.map(partitionStatistic),
    N = (n * (n - 1)) / 2;
  let numerator = ONE;

  for (let i = 1; i <= n; i++) {
    numerator = numerator.mul(q.pow(i).sub(1));
  }

  const regularCharacters = partitions.map((partition) =>
    numerator.divExact(partition.reduce((p, part) => p.mul(q.pow(part).sub(1)), ONE)),
  );
  const pairing = greenPairing({ ...data, gradedRegular: regularCharacters }, N);
  const factors = greenFactorization(pairing, b, 2 * N);

  const integral = (p: ValuePolynomial): LaurentPolynomial => {
    if (p instanceof RationalLaurentPolynomial) {
      if (p.denominator !== 1n) {
        throw new Error('Nonintegral type A coefficient');
      }

      return p.numerator;
    }

    return p;
  };

  const unipotent = factors.X.map((row) => row.map(integral));
  const green = transformGreenRows(
    unipotent,
    partitions.map((_, c) => data.characters.map((row) => row[c])),
  ).map((row) => row.map(integral));
  const classSizes = partitions.map((_, i) => integral(factors.Y[i][i]));
  const result = Object.freeze({
    green: freezeRows(green),
    unipotent: freezeRows(unipotent),
    classSizes: Object.freeze(classSizes),
  });
  cache.set(n, result);

  return result;
}
