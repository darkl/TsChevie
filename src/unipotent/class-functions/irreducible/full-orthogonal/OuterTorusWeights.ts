import type { SignedCycleMatch } from '../../symbolic/signed-cycles/SignedCycleData.js';
import {
  signedBlockMatches,
  type RelativeSignedCycle,
  type SignedMatchingBlock,
} from '../../symbolic/signed-cycles/SignedBlockMatching.js';
import type { LineRow } from './SingularLines.js';

type WeylRow = 'trivial' | LineRow;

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

/** Twisted Weyl coefficients in the positive-at-a-symmetry convention. */
export function twistedWeight(
  cycles: readonly RelativeSignedCycle[],
  row: WeylRow,
  dual: boolean,
): number {
  const { positive, negative, determinant } = outerCycleStatistics(cycles);
  let trace = 1;
  if (row === 'reflection') {
    trace = positive - negative;
  }
  if (row === 'standard') {
    trace = positive + negative - 1;
  }
  if (dual) {
    return determinant * trace;
  }
  return trace;
}

/** Order-independent signed cycle key used by exact torus functionals. */
export function outerCycleKey(cycles: readonly RelativeSignedCycle[]): string {
  return cycles
    .map((c) => c.length * c.sign)
    .sort((a, b) => a - b)
    .join(',');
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
