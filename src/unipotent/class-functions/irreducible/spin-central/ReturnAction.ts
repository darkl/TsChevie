import { initialRank } from '../mixed/MixedSpinOrder.js';
import type { ReturnShape } from '../orthogonal-return/OrthogonalReturnOrder.js';
import type { Sign } from '../signed/SignedSpinTypes.js';

/** Compare the unscaled h of (32.2) with the V₀ reference. On a
 * positive-defect seed take h of cocycle V₀, possible since the
 * two primitive patterns have disjoint supports. At defect zero
 * use the stabilizing component on the initial orientation.
 * Each c or x plane changes the cocycle by z. The free scalar
 * tori extend the residual volume without a change of index. */
export function orderedReturnCocycle(order: ReturnShape): 0 | 1 {
  const { firstIndex, symbol, relativeRank, sector, volume } = order;
  const planes = symbol.rank - initialRank(firstIndex) + relativeRank;
  let parity = planes % 2;
  if (firstIndex === 0 && sector.beta.mul((-1) ** volume).toBigInt() === -1n) {
    parity = 1 - parity;
  }
  if (parity === 0) {
    return 0;
  }
  return 1;
}

/** Images of the rows (Δ+, Δ−, HΔ+, HΔ−) under pullback by a proper
 * nonsquare similitude. Indices are zero-based in the same packet. */
export type SpinDiagonalPermutation = readonly [number, number, number, number];

/** Pullbacks with cocycle V₀ and V₁ respectively, on one unequal nonsquare return. */
export type SpinVolumeActions = readonly [SpinDiagonalPermutation, SpinDiagonalPermutation];

/** A mark belongs to the actual h in (32.2), before scalar normalization. */
export function checkDiagonalCocycle(cocycle: 0 | 1 | undefined, unequal: boolean): void {
  if (cocycle === undefined) {
    return;
  }
  if (!unequal) {
    throw new RangeError('A diagonal cocycle requires an unequal nonsquare D return');
  }
  if (cocycle !== 0 && cocycle !== 1) {
    throw new RangeError('The diagonal cocycle index must be zero or one');
  }
}

// Write H=s h with s=(-κ(−1))^l(−1)^m. If h has cocycle V_j,
// pullback with cocycle V_ρ acts by s(−1)^(ρ+j) H on differences.
// The extra z changes the spinor sign, independently of χ_Z(V_ρ).
function comparison(order: ReturnShape, j: 0 | 1, rho: 0 | 1): Sign {
  if (j === rho) {
    return order.diagonal;
  }
  return -order.diagonal as Sign;
}

/** Identify h from a marked pullback of Δ at V_ρ. Require a unique
 * coefficient identity, independently of the ordinary pair sums. */
export function identifyCocycle(order: ReturnShape, matches: (sign: Sign) => boolean): 0 | 1 {
  const first = matches(comparison(order, 0, order.volume));
  const second = matches(comparison(order, 1, order.volume));
  if (first && second) {
    throw new RangeError('Use a separating class with nonzero HΔ for the diagonal pullback');
  }
  if (!first && !second) {
    throw new RangeError('The marked pullback must agree with HΔ up to one common sign');
  }

  let index: 0 | 1 = 0;
  if (second) {
    index = 1;
  }
  if (order.diagonalCocycle !== undefined && order.diagonalCocycle !== index) {
    throw new RangeError('The marked pullback disagrees with the diagonal cocycle');
  }
  return index;
}

/** Both pair sums interchange. The reverse arrow on the differences
 * has the additional factor H²=(−1)^a, including in the cyclic case. */
export function volumeActions(order: ReturnShape, cocycle: 0 | 1): SpinVolumeActions {
  function image(rho: 0 | 1): SpinDiagonalPermutation {
    const sign = comparison(order, cocycle, rho);
    const first = Number(sign < 0);
    const second = Number(order.delta * sign < 0);
    return Object.freeze([2 + first, 3 - first, second, 1 - second] as const);
  }
  return Object.freeze([image(0), image(1)] as const);
}
