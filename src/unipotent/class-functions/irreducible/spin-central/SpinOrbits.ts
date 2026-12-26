import type { ReturnShape } from '../orthogonal-return/OrthogonalReturnOrder.js';
import { volumeActions } from './ReturnAction.js';
import { CyclotomicNumber } from '../../../../algebra/CyclotomicNumber.js';
import { central } from '../mixed/MixedSpinOrder.js';
import type { Sign } from '../signed/SignedSpinTypes.js';
import { exchangeSpectrum, type SignedSpinPacketLabel } from '../spin-exchange/ExchangeSpectrum.js';
import type { PacketShape, SpinFieldResidue, VectorOrder } from '../spin-packets/PacketShape.js';
import { spinCentre, type SpinCentralCharacter, type HalfSpinOrbit } from './SpinCentre.js';

function orbits(...members: HalfSpinOrbit[]): readonly HalfSpinOrbit[] {
  return Object.freeze(members.map((pair) => Object.freeze(pair)));
}

/** Pair the stabilizing negator with V₀. Exchanging the sides of a
 * four-set has coordinate sum zero. Inverting the x slot contributes
 * (−1)^(a/2), with a further sign for an end reversal. */
export function negatorSign(orientation: Sign, size: number): Sign {
  return (orientation * (-1) ** (size / 2)) as Sign;
}

/** Pure type A or a single connected fork. A component surviving in
 * X_η fixes each member. Translation by z reverses the component sign. */
export function singlePairCentre(
  dimension: number,
  sign: Sign,
  first: CyclotomicNumber,
  pairing: Sign,
): SpinCentralCharacter {
  return spinCentre(dimension, sign, first, (rho) => {
    if (pairing * (-1) ** rho === 1) {
      return orbits([0], [1]);
    }
    return orbits([0, 1]);
  });
}

/** Square-multiplier graph order. The second nondegenerate difference
 * is the pullback by h₀. At forks its two eigenvalues are opposite. */
export function graphCentre(dimension: number, value: Sign, matching?: Sign): SpinCentralCharacter {
  return spinCentre(dimension, 1, CyclotomicNumber.of(value), (rho) => {
    if (matching !== undefined) {
      if (matching * (-1) ** rho === 1) {
        return orbits([0], [1], [2, 3]);
      }
      return orbits([0, 1], [2], [3]);
    }
    if (rho === 0) {
      return orbits([0, 2], [1, 3]);
    }
    return orbits([0, 3], [1, 2]);
  });
}

/** Undo the displayed volume mark once. In the four-member case
 * take the partners of indices 0 and 1 from the actual pullback.
 * Odd rank has two permutations but no half-spin quotient. */
export function returnCentre(order: ReturnShape, beta: CyclotomicNumber): SpinCentralCharacter {
  const {
    domain: { dimension },
    diagonalCocycle,
    volume,
  } = order;
  const first = beta.mul((-1) ** volume);
  if (order.equal) {
    return singlePairCentre(dimension, -1, first, negatorSign(order.orientation, order.a));
  }
  if (diagonalCocycle === undefined) {
    return spinCentre(dimension, -1, first);
  }
  const actions = volumeActions(order, diagonalCocycle);
  const centre = spinCentre(dimension, -1, first, (rho) => {
    const [i, j] = actions[rho];
    return orbits([0, i], [1, j]);
  });
  return Object.freeze({ ...centre, volumeActions: actions });
}

/** Read the centre once from the normalized signed spectrum, before
 * constructing any Green columns or determinant transports. */
export function packetCentre(
  order: PacketShape | VectorOrder,
  freeVolume: Sign = 1,
): SpinCentralCharacter {
  const { dimension, coveringSign } = order.domain;
  if (order.odd) {
    return spinCentre(dimension, coveringSign);
  }
  if ('matching' in order) {
    const value = (central(order, order.symbol.rank, order.delta) * freeVolume) as Sign;
    if (order.forks) {
      return graphCentre(dimension, value, order.pairing);
    }
    return graphCentre(dimension, value);
  }
  if (coveringSign === 1) {
    // The only remaining positive sector is a pure type A spectrum.
    return singlePairCentre(
      dimension,
      1,
      CyclotomicNumber.of(freeVolume),
      negatorSign(order.orientation, order.a),
    );
  }
  return returnCentre(order, order.sector.beta.mul(freeVolume));
}

/** Select the finite PΩ and half-spin images of an ordered Spin packet.
 * This calculation is conditional on the full, disjoint dual four-sets.
 * A diagonalCocycle mark also determines both permutations for an
 * unequal nonsquare return. No column or field size is needed here.
 * @param label Splitting spectrum with the same orientations as signedSpinPacketExpression.
 * @param residue Odd value of q modulo eight.
 * @returns Common central character and the eligible kernels in weight lattice order.
 * @example
 * const centre = signedSpinCentre({ symbol:[[1],[1]], coveringSign:1 },3);
 * centre.halfSpin[0].orbits; // [[0],[1],[2,3]]
 * @throws RangeError for incompatible symbols, frames or residue. */
export function signedSpinCentre(
  label: SignedSpinPacketLabel,
  residue: SpinFieldResidue,
): SpinCentralCharacter {
  const { order, volume } = exchangeSpectrum(label, residue);
  return packetCentre(order, volume);
}
