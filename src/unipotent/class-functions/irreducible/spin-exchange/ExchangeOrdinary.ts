import type { OrthogonalCharacterTerm } from '../orthogonal/OrthogonalCharacterTypes.js';
import { RationalLaurentPolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import { polynomialCombination } from '../../../green/GreenKernel.js';
import { mixedRows } from '../mixed/MixedSpinOrdinary.js';
import type { Sign } from '../signed/SignedSpinTypes.js';
import { orthogonalCharacterExpression } from '../orthogonal/OrthogonalCharacterExpression.js';
import type { OrthogonalJordanCharacter } from '../orthogonal/OrthogonalCharacterTypes.js';
import type {
  FaithfulGSpinCharacterExpression,
  FaithfulGSpinPoint,
} from '../spin-expressions/FaithfulGSpinCharacter.js';
import type { FaithfulGSpinTerm } from '../spin-expressions/FaithfulGSpinTerms.js';
import { spinNormCondition } from '../spin-expressions/SpinNorm.js';
import {
  checkPacketOrbits,
  packetExponent,
  packetGroup,
  packetSums,
} from '../spin-packets/PacketOrdinary.js';
import type { FaithfulGSpinPower, SpinPacketPower } from '../spin-expressions/SpinPhases.js';
import type { ExchangeSpectrum } from './ExchangeSpectrum.js';

type Sum = Pick<
  FaithfulGSpinCharacterExpression,
  'terms' | 'degree' | 'conditions' | 'normCondition'
>;

/** Put the prescribed phases of a vector restriction on the final unit coordinate. */
export function vectorPhaseTerms(
  terms: readonly OrthogonalCharacterTerm[],
  count: number,
  minus: Sign,
): readonly FaithfulGSpinTerm[] {
  return terms.map((term): FaithfulGSpinTerm => {
    const powers = term.theta.argument.map((argument, coordinate) => ({
      coordinate,
      argument,
      exponent: new RationalLaurentPolynomial(1),
    }));
    // The last, unit coordinate carries the prescribed negative-space phases.
    for (const power of term.orthogonalPhase ?? []) {
      let exponent = power.exponent;
      if (!(exponent instanceof RationalLaurentPolynomial)) {
        exponent = new RationalLaurentPolynomial(exponent);
      }
      powers.push({ argument: power.argument, exponent, coordinate: count });
    }
    let coefficient = term.coefficient;
    if (term.quadraticMinusOne === true && minus === -1) {
      coefficient = polynomialCombination([[coefficient, -1]]);
    }
    return { coefficient, theta: { kind: 'theta', powers } };
  });
}
function vectorSums(spectrum: ExchangeSpectrum, point: FaithfulGSpinPoint): Sum[] {
  const { order, frame, residue, factors } = spectrum;
  const { maximumTerms } = order.domain;
  let labels: OrthogonalJordanCharacter[];
  if ('matching' in order) {
    labels = mixedRows(
      BigInt(residue),
      order.symbol,
      order.delta,
      (order.matching * frame) as Sign,
      factors,
    );
  } else if (!order.odd) {
    let orientation: 'even' | 'odd' = 'even';
    if (order.orientation * frame === -1) {
      orientation = 'odd';
    }
    labels = [{ factors, orientation }];
  } else {
    labels = [{ factors }];
  }
  const group = packetGroup(order);
  const normCondition = spinNormCondition(point.vector);
  return labels.map((label) => {
    const ordinary = orthogonalCharacterExpression(group, label, point.vector, maximumTerms);
    checkPacketOrbits(point, ordinary.parameter);
    const terms = vectorPhaseTerms(ordinary.terms, factors.length, order.minus);
    return { terms, degree: ordinary.degree, conditions: ordinary.conditions, normCondition };
  });
}

/** Present every ordinary sum on the same independent four-set coordinates as the difference. */
export function exchangeOrdinary(
  spectrum: ExchangeSpectrum,
  point: FaithfulGSpinPoint,
): {
  readonly sums: readonly Sum[];
  substitute(p: FaithfulGSpinPower): readonly SpinPacketPower[];
} {
  const { order, frame, coveringSign, factors, weights } = spectrum;
  let sums: readonly Sum[];
  if (coveringSign === -1 && !('matching' in order)) {
    sums = packetSums(order, point, factors, frame);
  } else {
    sums = vectorSums(spectrum, point);
  }
  function substitute(p: FaithfulGSpinPower): readonly SpinPacketPower[] {
    const { argument, exponent } = p;
    const weight = weights[p.coordinate - Number(order.lambda.length > 0)];
    if (weight === undefined) {
      return [{ argument, exponent: packetExponent(order, p.coordinate, exponent) }];
    }
    const { coordinate, slope, twiceConstant } = weight;
    const { numerator, denominator } = exponent;
    return [
      {
        argument,
        coordinate,
        exponent: new RationalLaurentPolynomial(numerator.mul(slope), denominator),
      },
      {
        argument,
        exponent: new RationalLaurentPolynomial(numerator.mul(twiceConstant), 2n * denominator),
      },
    ];
  }
  return { sums, substitute };
}
