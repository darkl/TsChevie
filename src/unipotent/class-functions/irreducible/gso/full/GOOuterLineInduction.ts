import { ONE, q, type LaurentPolynomial } from '../../../../../algebra/LaurentPolynomial.js';
import type { NormalizedLinearBlock } from '../../../symbolic/signed-cycles/LinearBlocks.js';
import type { GOWeightedLineCharacter } from '../GSOTypes.js';
import { goOuterPolarLineCoefficient, goOuterPolarTraces } from './GOOuterPolar.js';

/** Centralizer data for the canonical Steinberg extension on a nonsquare outer GO class. */
export interface GOOuterSteinbergData {
  readonly exponent: number;
  readonly sign: number;
  readonly exchangedIdentity: boolean;
  readonly mixedBlocks: readonly number[];
}

/** Compute the return-field p-part and rational rank sign once for all Steinberg fibres. */
export function goOuterSteinbergData(
  rank: number,
  exchangedRank: number,
  blocks: readonly NormalizedLinearBlock[],
  exchangedIdentity: boolean,
): GOOuterSteinbergData {
  let splitRank = exchangedRank,
    exponent = 2 * exchangedRank * exchangedRank;
  const mixedBlocks: number[] = [];
  for (const [i, block] of blocks.entries()) {
    const m = block.multiplicity;
    exponent += (block.length * m * (m - 1)) / 2;
    if (block.sign === 1) {
      splitRank += m;
    } else {
      splitRank += Math.floor(m / 2);
    }
    if (block.unipotentPartition.length !== m) {
      mixedBlocks.push(i);
    }
  }
  return Object.freeze({
    exponent,
    sign: (-1) ** (rank - 1 - splitRank),
    exchangedIdentity,
    mixedBlocks: Object.freeze(mixedBlocks),
  });
}

interface LineCoefficient {
  readonly block: NormalizedLinearBlock;
  readonly coefficient: LaurentPolynomial;
}

/** Count rational eigenlines with the canonical trivial, Steinberg or polar quotient fibre.
 * Quotient branches share the normalized GL primary and the existing ordered polar traces. */
export function goOuterLineCoefficients(
  blocks: readonly NormalizedLinearBlock[],
  steinberg: GOOuterSteinbergData,
  row: GOWeightedLineCharacter['row'],
): readonly LineCoefficient[] {
  const coefficients: LineCoefficient[] = [];
  const quotientSteinberg = row === 'weighted-line-steinberg';
  const polarTraces = goOuterPolarTraces(blocks);
  if (quotientSteinberg && (!steinberg.exchangedIdentity || steinberg.mixedBlocks.length > 1)) {
    return Object.freeze(coefficients);
  }
  for (const [i, block] of blocks.entries()) {
    if (block.length !== 1 || block.sign !== 1) {
      continue;
    }
    let coefficient = q.pow(block.unipotentPartition.length).sub(1).divExact(q.sub(1));
    if (quotientSteinberg) {
      if (steinberg.mixedBlocks.length === 1) {
        if (
          steinberg.mixedBlocks[0] !== i ||
          block.multiplicity - block.unipotentPartition.length !== 1
        ) {
          continue;
        }
        // The quotient kills a rank-one nilpotent exactly at its image line.
        coefficient = ONE;
      }
      coefficient = coefficient
        .mul(q.pow(steinberg.exponent - block.multiplicity + 1))
        .mul(steinberg.sign);
    }
    if (row === 'weighted-line-polar-r') {
      coefficient = goOuterPolarLineCoefficient(block, polarTraces, 'polar-r');
    } else if (row === 'weighted-line-polar-s') {
      coefficient = goOuterPolarLineCoefficient(block, polarTraces, 'polar-s');
    }
    coefficients.push(Object.freeze({ block, coefficient }));
  }
  return Object.freeze(coefficients);
}
