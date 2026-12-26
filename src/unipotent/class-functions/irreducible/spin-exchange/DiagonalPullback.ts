import { diagonalFrame, type ReturnPullback } from '../orthogonal-return/ReturnDescent.js';
import { identifyCocycle } from '../spin-central/ReturnAction.js';
import { packetPoint, type SpinFieldResidue } from '../spin-packets/PacketShape.js';
import { collect, type FaithfulSpinPacketTerm } from '../spin-packets/PacketTerms.js';
import { exchangeDifferences } from './ExchangeDifferences.js';
import {
  exchangeSpectrum,
  type SignedSpinPacketPoint,
  type SignedSpinPacketLabel,
} from './ExchangeSpectrum.js';

/** Proper and covering comparisons at the actual V_ρ pullback, with
 * its own cuts, flags and local transports. The orbits and proper end
 * come from the original point. */
export type SignedSpinPullback = Pick<SignedSpinPacketPoint, keyof ReturnPullback>;

/**
 * Identify the cocycle V_j of the unscaled h of (32.2) on one marked
 * field branch. Compare Δ after the actual pullback with HΔ, retaining
 * every determinant phase, Gauss factor and power of √q. The index j
 * can then be reused as diagonalCocycle throughout this packet.
 * @param label Unequal nonsquare D return. Its volume specifies ρ, default zero.
 * @param point A separating class with nonzero HΔ and the usual h comparisons.
 * @param pullback Marks for the pullback by the similitude of cocycle V_ρ.
 * @param residue The odd residue of q modulo eight.
 * @throws RangeError for an incompatible packet, inconclusive or inconsistent comparison.
 * @example
 * const label = {symbol:[[3],[0]]} as const;
 * const element = symbolicElement('z',{fieldDegree:1});
 * const orbit = {degree:1, sign:1, partition:[6], element, quadratic:-1} as const;
 * const marks = {spinor:1, lift:1, transport:1} as const;
 * const point = {...marks, primary:[orbit], orientation:'even'} as const;
 * const diagonalCocycle = signedSpinDiagonalCocycle(label,point,marks,5);
 * signedSpinCentre({...label,diagonalCocycle},5).halfSpin[0].orbits; // [[0,2],[1,3]]
 */
export function signedSpinDiagonalCocycle(
  label: SignedSpinPacketLabel,
  point: SignedSpinPacketPoint,
  pullback: SignedSpinPullback,
  residue: SpinFieldResidue,
): 0 | 1 {
  const spectrum = exchangeSpectrum(label, residue);
  const { order } = spectrum;
  if ('matching' in order || order.odd || order.equal) {
    throw new RangeError('A diagonal cocycle requires an unequal nonsquare D return');
  }
  const { vector } = packetPoint(order, point);
  const [, second] = exchangeDifferences(spectrum, point, vector);
  if (second.length === 0) {
    throw new RangeError('Use a separating class with nonzero HΔ for the diagonal pullback');
  }

  const frame = diagonalFrame(vector.primary, pullback);
  const translated = { ...pullback, ...frame, orientation: vector.orientation };
  const [actual] = exchangeDifferences(spectrum, translated, { ...vector, ...frame }, true);

  return identifyCocycle(order, (sign) => {
    const difference = new Map<string, FaithfulSpinPacketTerm>();
    for (const { theta, coefficient } of actual) {
      collect(difference, theta, coefficient);
    }
    for (const { theta, coefficient } of second) {
      collect(difference, theta, coefficient.scale(-sign));
    }
    return difference.size === 0;
  });
}
