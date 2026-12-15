import { q, type LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
import type { RelativeSignedCycle } from '../../symbolic/signed-cycles/SignedBlockMatching.js';
import { outerCycleStatistics } from './OuterTorusWeights.js';
import type { EvenFieldData } from './OuterTypes.js';

// A cyclic chain with two symmetries. Only singleton and double
// counts survive the two descents and the elliptic determination.
function shortPairTrace(cycles: readonly RelativeSignedCycle[], tau: 1 | -1): LaurentPolynomial {
  const { positive, negative } = outerCycleStatistics(cycles);
  const signed = positive - negative;
  const singles = positive + negative;
  let signedDoubles = 0;
  let doubles = 0;
  for (const c of cycles) {
    if (c.length === 2) {
      signedDoubles += c.sign;
      doubles++;
    }
  }
  const common = (signed ** 2 - singles) / 2 + signedDoubles;
  const marked = (singles * (singles - 3)) / 2 + doubles;
  return q
    .pow(2)
    .mul(common + tau * marked)
    .add(q.mul(signed))
    .add(1);
}

/**
 * Complete columns for a cyclic chain plus an identity plane or two symmetries.
 * Keep the rational complement mark. A paired W(2) does not certify this formula.
 * See the descent and elliptic congruence proofs in docs/outer-orthogonal-traces.md.
 */
export function cyclicComplementTrace(
  data: EvenFieldData,
): ((cycles: readonly RelativeSignedCycle[]) => LaurentPolynomial) | undefined {
  const { fixed } = data.parameter;
  if (data.shape !== 'other' || typeof fixed === 'string') {
    return undefined;
  }
  if (fixed.length === 3 && fixed.every((c) => c.kind === 'cyclic')) {
    const pair = fixed.filter((c) => c.length === 2);
    if (pair.length === 2) {
      let tau: 1 | -1 = 1;
      if (pair[0].form !== pair[1].form) {
        tau = -1;
      }
      return (cycles) => shortPairTrace(cycles, tau);
    }
  }
  if (fixed.length !== 2 || !fixed.some((c) => c.kind === 'cyclic')) {
    return undefined;
  }
  const plane = fixed.find((c) => c.kind === 'paired' && c.length === 1);
  if (!plane) {
    return undefined;
  }
  return (cycles) => {
    const { positive, negative } = outerCycleStatistics(cycles);
    if (plane.form === 'split') {
      return q.mul(2 * positive - 1).add(1);
    }
    return q.mul(1 - 2 * negative).add(1);
  };
}
