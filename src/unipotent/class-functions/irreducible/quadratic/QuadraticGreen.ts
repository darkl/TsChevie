import { ZERO, type LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
import {
  orthogonalBlockChoices,
  type OrthogonalBlockChoice,
} from '../../symbolic/orthogonal/OrthogonalBlockClasses.js';
import type { RelativeSignedCycle } from '../../symbolic/signed-cycles/SignedBlockMatching.js';
import { traceBlock } from '../orthogonal/OrthogonalTraceMatches.js';

/** Shifted odd SO Green value with the sign of transport on the largest residual chain. */
export function positiveGreen(
  block: OrthogonalBlockChoice,
  height: number,
  cycles: readonly RelativeSignedCycle[],
): LaurentPolynomial {
  if (height > 0 && block.identity) {
    return ZERO;
  }
  const result = traceBlock(block, 1, 2 * height + 1).greenValue(cycles);
  if ('direct' in result) {
    throw new Error('An odd positive space has a single Green value');
  }
  if (height % 2 === 1) {
    return result.mul(cycles.reduce((s, c) => s * c.sign, 1));
  }
  return result;
}

/** Marked staircase for the symplectic source congruence in §22.6. */
export function flatClass(height: number): OrthogonalBlockChoice {
  // Section 22.6 uses ε₀ = ε₂ = −1. Omit the largest sign. On
  // three singletons the B provider uses the two D₈ quotient
  // generators instead, sending (1,0) to the point (0,1).
  const rank = 2 * height * (height + 1);
  const shape = Array.from({ length: 2 * height + 1 }, (_, i) => 4 * height + 1 - 2 * i);
  let component = 1;
  if (height > 1) {
    component = 2 ** (2 * height - 1) + 2 ** (2 * height - 3);
  }
  const block = orthogonalBlockChoices(rank).find(
    (c) => c.orbit.partition.join(',') === shape.join(',') && c.orbit.columns[0][1] === component,
  );
  if (block === undefined) {
    throw new Error('Missing marked odd staircase for the source sign');
  }
  return block;
}
