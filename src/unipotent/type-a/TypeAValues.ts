import type { LaurentPolynomial } from '../../algebra/LaurentPolynomial.js';
import { transformGreenRows } from '../green/GreenKernel.js';
import {
  freezeTypeAMatrix,
  integralTypeAPolynomial,
  typeAFactorization,
  type TypeAPolynomialMatrix,
} from './TypeAFactorization.js';

export interface TypeAValueData {
  readonly green: TypeAPolynomialMatrix;
  readonly unipotent: TypeAPolynomialMatrix;
  readonly classSizes: readonly LaurentPolynomial[];
}

const cache = new Map<number, TypeAValueData>();

/**
 * Expose split type-A values lazily. The common factorization supplies X as the
 * unipotent values and diagonal Y as class sizes. Green rows additionally apply
 * the transposed Weyl character table. Each transform is cached independently,
 * so an ICC request can reuse the factors without constructing either table.
 */
export function typeAValueData(n: number): TypeAValueData {
  if (!Number.isSafeInteger(n) || n < 0) {
    throw new RangeError('Type-A degree must be a nonnegative safe integer');
  }

  const cached = cache.get(n);

  if (cached !== undefined) {
    return cached;
  }

  let green: TypeAPolynomialMatrix | undefined;
  const result = Object.freeze({
    get green(): TypeAPolynomialMatrix {
      if (green === undefined) {
        const { weyl, X } = typeAFactorization(n);
        const characters = weyl.partitions.map((_, c) => weyl.characters.map((row) => row[c]));
        green = freezeTypeAMatrix(
          transformGreenRows(X, characters).map((row) => row.map(integralTypeAPolynomial)),
        );
      }

      return green;
    },
    get unipotent(): TypeAPolynomialMatrix {
      return typeAFactorization(n).X;
    },
    get classSizes(): readonly LaurentPolynomial[] {
      return typeAFactorization(n).classSizes;
    },
  });
  cache.set(n, result);

  return result;
}
