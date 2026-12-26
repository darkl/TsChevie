import { ONE, ZERO, q, type LaurentPolynomial } from '../../../../../algebra/LaurentPolynomial.js';
import type { NormalizedLinearBlock } from '../../../symbolic/signed-cycles/LinearBlocks.js';

/** Centralizer data for the canonical Steinberg extension on a nonsquare outer GO class. */
export interface GOOuterSteinbergData {
  /** Ambient vector rank, retained for singular-line quotients. */
  readonly rank: number;
  /** Rank of the odd return space over the quadratic field. */
  readonly exchangedRank: number;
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
    rank,
    exchangedRank,
    exponent,
    sign: (-1) ** (rank - 1 - splitRank),
    exchangedIdentity,
    mixedBlocks: Object.freeze(mixedBlocks),
  });
}

/** Canonical disconnected Steinberg trace, supported on semisimple classes at odd q. */
export function goOuterSteinbergTrace(data: GOOuterSteinbergData): LaurentPolynomial {
  if (!data.exchangedIdentity || data.mixedBlocks.length > 0) {
    return ZERO;
  }
  return q.pow(data.exponent).mul(data.sign);
}

/** Dual of a singleton line-count polynomial with the other centralizer factors trivial.
 * A split singleton counts quotient-Steinberg lines on one eigenspace.
 * A norm singleton uses the unitary duality sign and the geometric sum at -q. */
export function goOuterSteinbergLineCoefficient(
  block: NormalizedLinearBlock,
  index: number,
  data: GOOuterSteinbergData,
): LaurentPolynomial {
  if (block.length !== 1 || !data.exchangedIdentity || data.mixedBlocks.length > 1) {
    return ZERO;
  }

  const m = block.multiplicity;
  const t = q.mul(block.sign);
  let lines = t.pow(m).sub(1).divExact(t.sub(1));
  if (data.mixedBlocks.length === 1) {
    if (data.mixedBlocks[0] !== index || m - block.unipotentPartition.length !== 1) {
      return ZERO;
    }
    // Quotienting by the unique image line makes a transvection trivial.
    lines = ONE;
  }

  return lines.mul(q.pow(data.exponent - m + 1)).mul(data.sign * block.sign ** (m - 1));
}
