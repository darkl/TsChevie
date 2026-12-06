// Springer normalization follows MIT Chevie.jl Ucl.jl.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import type { ValuePolynomial } from '../../algebra/RationalLaurentPolynomial.js';
import {
  greenPairing,
  greenFactorization,
  transformGreenRows,
  type GreenFactorization,
  type WeylCharacterData,
} from './GreenKernel.js';

/** Geometry and relative Weyl data for one generalized Springer block. */
export interface SpringerGreenInput {
  readonly rank: number;
  readonly positiveRoots: number;
  readonly relativeRank: number;
  readonly relativePositiveRoots: number;
  readonly weyl: WeylCharacterData;
  /** Borel-fiber dimensions in relative Weyl-character order. */
  readonly dimensions: readonly number[];
}

/** Local-system factors and unshifted Green rows, before component-character expansion. */
export interface SpringerGreenBlock extends GreenFactorization {
  /** Raw Weyl pairing M=X*Y*X^T, shared with normalized ICC construction. */
  readonly pairing: readonly (readonly ValuePolynomial[])[];
  /** Relative Green rows, computed on the first access and then cached. */
  readonly green: readonly (readonly ValuePolynomial[])[];
  /** Cuspidal-Levi exponent (rank-relativeRank)/2; may be half-integral. */
  readonly shift: number;
}

const cache = new WeakMap<WeylCharacterData, Map<string, SpringerGreenBlock>>();

/**
 * Compute a local Green block through the shared exact interpolation/factorization kernel.
 * Character rows and dimensions have the same order; Green rows are relative Weyl classes.
 * The returned rational polynomials omit the cuspidal-Levi q shift so that callers can
 * apply it in their exact scalar domain after component expansion. Equivalent blocks
 * share their immutable factors, including conjugate Spin central-character series.
 * The Green row transform is lazy, so ICC construction can reuse X/Y/M directly.
 */
export function springerGreenBlock(input: SpringerGreenInput): SpringerGreenBlock {
  const exponent = input.positiveRoots + input.relativeRank - input.rank;
  const shift = (input.rank - input.relativeRank) / 2;
  const key = JSON.stringify([exponent, input.relativePositiveRoots, shift, input.dimensions]);
  let blocks = cache.get(input.weyl);

  if (blocks === undefined) {
    blocks = new Map<string, SpringerGreenBlock>();
    cache.set(input.weyl, blocks);
  }

  const prior = blocks.get(key);

  if (prior !== undefined) {
    return prior;
  }

  const pairing = Object.freeze(
    greenPairing(input.weyl, exponent).map((row) => Object.freeze(row)),
  );
  const factors = greenFactorization(
    pairing,
    input.dimensions,
    exponent + input.relativePositiveRoots,
  );
  let green: SpringerGreenBlock['green'] | undefined;
  const result: SpringerGreenBlock = Object.freeze({
    ...factors,
    pairing,
    shift,
    get green(): SpringerGreenBlock['green'] {
      green ??= transformGreenRows(
        factors.X,
        input.weyl.characters.map((_, c) => input.weyl.characters.map((row) => row[c])),
      );

      return green;
    },
  });

  blocks.set(key, result);

  return result;
}
