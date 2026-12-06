// Stored ICC normalization follows MIT Chevie.jl src/Ucl.jl.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import {
  RationalLaurentPolynomial,
  type ValuePolynomial,
} from '../../algebra/RationalLaurentPolynomial.js';
import type { ICCSeriesData, ICCPolynomialMatrix } from './ICCTypes.js';
import {
  springerGreenBlock,
  type SpringerGreenInput,
  type SpringerGreenBlock,
} from './SpringerGreen.js';

type ICCBlock = Pick<ICCSeriesData, 'scalar' | 'L' | 'omega' | 'dimBu' | 'blocks'>;
const cache = new WeakMap<SpringerGreenBlock, Map<string, ICCBlock>>();

function shiftPolynomial(value: ValuePolynomial, exponent: number): ValuePolynomial {
  if (value instanceof RationalLaurentPolynomial) {
    return new RationalLaurentPolynomial(value.numerator.shift(exponent), value.denominator);
  }

  return value.shift(exponent);
}

function freezePolynomials(matrix: ICCPolynomialMatrix): ICCPolynomialMatrix {
  return Object.freeze(matrix.map((row) => Object.freeze(row)));
}

/**
 * Normalize the cached Springer factors in a specified public character order.
 * If D=diag(q^b), X=D*P^T and M=X*Y*X^T give P[y,x]=q^-b_x X[x,y],
 * L=Y and omega=D^-1*M*D^-1. The raw pairing already contains
 * q^(N+relativeRank-semisimpleRank). The separate cuspidal-Levi half-power
 * used by Green functions never enters these ICC matrices.
 * No Green row transform or unipotent Fourier transform is requested here.
 */
export function springerICCBlock(input: SpringerGreenInput, order: readonly number[]): ICCBlock {
  const factors = springerGreenBlock(input);
  let blocks = cache.get(factors);

  if (blocks === undefined) {
    blocks = new Map<string, ICCBlock>();
    cache.set(factors, blocks);
  }

  const key = order.join(',');
  const prior = blocks.get(key);

  if (prior !== undefined) {
    return prior;
  }

  const b = input.dimensions;
  const dimBu = Object.freeze(order.map((i) => b[i]));
  const dimensions = [...new Set(dimBu)].sort((a, b) => b - a);
  const result: ICCBlock = Object.freeze({
    scalar: freezePolynomials(
      order.map((y) => order.map((x) => shiftPolynomial(factors.X[x][y], -b[x]))),
    ),
    L: freezePolynomials(order.map((y) => order.map((z) => factors.Y[y][z]))),
    omega: freezePolynomials(
      order.map((i) => order.map((j) => shiftPolynomial(factors.pairing[i][j], -b[i] - b[j]))),
    ),
    dimBu,
    blocks: Object.freeze(
      dimensions.map((dimension) =>
        Object.freeze(dimBu.flatMap((b, i) => (b === dimension ? [i] : []))),
      ),
    ),
  });
  blocks.set(key, result);

  return result;
}
