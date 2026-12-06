// Lusztig–Shoji conventions follow MIT Chevie.jl Ucl.jl and
// GenLinearAlgebra.jl. Copyright (c) 2025 Jean Michel and contributors;
// see LICENSES/Chevie.jl.txt and LICENSES/GenLinearAlgebra.jl.txt.
// Symmetric-group characters are computed independently.
import { ONE, q, type LaurentPolynomial } from '../../algebra/LaurentPolynomial.js';
import {
  RationalLaurentPolynomial,
  type ValuePolynomial,
} from '../../algebra/RationalLaurentPolynomial.js';
import { greenFactorization, greenPairing } from '../green/GreenKernel.js';
import {
  partitionStatistic,
  symmetricCharacterData,
  type SymmetricCharacterData,
} from '../classical/characters/SymmetricCharacters.js';
import { typeAOrderProduct } from './TypeAProducts.js';

export type TypeAPolynomialMatrix = readonly (readonly LaurentPolynomial[])[];

/** One cached M=X*Y*X^T decomposition, before Green or character row transforms. */
export interface TypeAFactorization {
  readonly weyl: SymmetricCharacterData;
  readonly dimBu: readonly number[];
  readonly pairing: TypeAPolynomialMatrix;
  readonly X: TypeAPolynomialMatrix;
  readonly Y: TypeAPolynomialMatrix;
  readonly classSizes: readonly LaurentPolynomial[];
}

export function freezeTypeAMatrix(matrix: TypeAPolynomialMatrix): TypeAPolynomialMatrix {
  return Object.freeze(matrix.map((row) => Object.freeze([...row])));
}

/** Type-A factors are integral; reject a failed reconstruction before caching it. */
export function integralTypeAPolynomial(value: ValuePolynomial): LaurentPolynomial {
  if (value instanceof RationalLaurentPolynomial) {
    if (value.denominator !== 1n) {
      throw new Error('Nonintegral type A coefficient');
    }

    return value.numerator;
  }

  return value;
}

const cache = new Map<number, TypeAFactorization>();

/**
 * Factor the split type-A pairing once per natural degree n. The graded-regular
 * value on cycle type lambda is prod_(i=1..n)(q^i-1)/prod_j(q^lambda_j-1).
 * N=n*(n-1)/2 supplies the pairing exponent and 2*N the interpolation bound.
 * dimBu=n(lambda) fixes the diagonal q^dimBu of X. All callers retain the same
 * Weyl-character order, including equal-dimension blocks. No row transform is
 * performed here; ICC and value tables share these immutable factors.
 */
export function typeAFactorization(n: number): TypeAFactorization {
  const cached = cache.get(n);

  if (cached !== undefined) {
    return cached;
  }

  const weyl = symmetricCharacterData(n);
  const dimBu = Object.freeze(weyl.partitions.map(partitionStatistic));
  const N = (n * (n - 1)) / 2;
  const numerator = typeAOrderProduct(n);
  const gradedRegular = weyl.partitions.map((partition) =>
    numerator.divExact(partition.reduce((p, part) => p.mul(q.pow(part).sub(1)), ONE)),
  );
  const pairing = freezeTypeAMatrix(greenPairing({ ...weyl, gradedRegular }, N));
  const factors = greenFactorization(pairing, dimBu, 2 * N);
  const X = freezeTypeAMatrix(factors.X.map((row) => row.map(integralTypeAPolynomial)));
  const Y = freezeTypeAMatrix(factors.Y.map((row) => row.map(integralTypeAPolynomial)));
  const result = Object.freeze({
    weyl,
    dimBu,
    pairing,
    X,
    Y,
    classSizes: Object.freeze(Y.map((row, i) => row[i])),
  });
  cache.set(n, result);

  return result;
}
