import type { SignedCycleMatch } from '../../../symbolic/signed-cycles/SignedCycleData.js';
import {
  signedBlockMatches,
  type RelativeSignedCycle,
  type SignedMatchingBlock,
} from '../../../symbolic/signed-cycles/SignedBlockMatching.js';

/** Low-degree cycle counts and determinant used by the outer torus weights. */
interface OuterCycleStatistics {
  readonly positive: number;
  readonly negative: number;
  readonly determinant: number;
}

/** Singleton counts and the signed-permutation determinant in the given torus type. */
export function outerCycleStatistics(cycles: readonly RelativeSignedCycle[]): OuterCycleStatistics {
  let positive = 0,
    negative = 0,
    determinant = 1;
  for (const c of cycles) {
    if (c.length === 1) {
      if (c.sign === 1) {
        positive++;
      } else {
        negative++;
      }
    }
    determinant *= (-1) ** (c.length - 1) * c.sign;
  }
  return { positive, negative, determinant };
}

/** Match each signed torus slot to a primary. The outer fixed space supplies
 * the determinant correction, so each rational point is counted once. */
export function outerTorusMatches(
  blocks: readonly SignedMatchingBlock[],
  cycles: readonly RelativeSignedCycle[],
  budget: number,
): readonly SignedCycleMatch[] {
  const target = cycles.map((c) => ({ ...c, indices: [], oddFrame: false }));
  return signedBlockMatches(blocks, target, budget);
}
