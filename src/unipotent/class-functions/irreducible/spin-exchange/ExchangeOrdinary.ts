import { q, ONE, ZERO, type LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
import { RationalLaurentPolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import { polynomialCombination } from '../../../green/GreenKernel.js';
import { mixedRows } from '../mixed/MixedSpinOrdinary.js';
import type { Sign } from '../signed/SignedSpinTypes.js';
import type { RootDatum } from '../../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import { rootdatum } from '../../../../rootdata/RootDatumConstructors.js';
import { orthogonalCharacterExpression } from '../orthogonal/OrthogonalCharacterExpression.js';
import type {
  OrthogonalCharacterFactor,
  OrthogonalJordanCharacter,
} from '../orthogonal/OrthogonalCharacterTypes.js';
import type {
  FaithfulGSpinCharacterExpression,
  FaithfulGSpinPoint,
} from '../spin-expressions/FaithfulGSpinCharacter.js';
import type {
  FaithfulGSpinPower,
  FaithfulGSpinTerm,
} from '../spin-expressions/FaithfulGSpinTerms.js';
import { spinNormCondition } from '../spin-expressions/SpinNorm.js';
import { checkPacketOrbits, packetExponent, packetSums } from '../spin-packets/PacketOrdinary.js';
import type { SpinPacketPower } from '../spin-packets/PacketTerms.js';
import type { ExchangeSpectrum } from './ExchangeSpectrum.js';

interface Weight {
  readonly coordinate: number;
  readonly slope: LaurentPolynomial;
  readonly twiceConstant: LaurentPolynomial;
}

type Sum = Pick<
  FaithfulGSpinCharacterExpression,
  'terms' | 'degree' | 'conditions' | 'normCondition'
>;

// Separate Frobenius returns give the two residues k,k+(Q−ε)/2.
// When exchanged, the 2e-cycle has residue (Q+ε)(k+1/2)+δmR.
/** Straighten the Frobenius action before inserting the quadratic slots. */
export function ordinaryFactors(spectrum: ExchangeSpectrum) {
  const factors: OrthogonalCharacterFactor[] = [];
  const weights: Weight[] = [];
  for (const [coordinate, row] of spectrum.rows.entries()) {
    const { degree, sign, partition, exchanged } = row;
    function add(
      e: number,
      epsilon: 1 | -1,
      slope: LaurentPolynomial,
      twiceConstant: LaurentPolynomial,
    ): void {
      factors.push({ degree: e, sign: epsilon, partition, character: 'f' + factors.length });
      weights.push({ coordinate, slope, twiceConstant });
    }
    if (exchanged) {
      const Q = q.pow(degree);
      const slope = Q.add(sign);
      let shift = slope;
      if (sign === -1 && spectrum.coveringSign === -1) {
        shift = shift.add(Q.sub(1).divExact(q.sub(1)).mul(2));
      }
      add(2 * degree, 1, slope, shift);
    } else {
      add(degree, sign, ONE, ZERO);
      add(degree, sign, ONE, row.modulus);
    }
  }
  return { factors, weights };
}

/** The same factors, in connected order, determine the rank sign in the fixed Weyl sum. */
export function ordinarySlots(
  spectrum: ExchangeSpectrum,
  free: readonly OrthogonalCharacterFactor[],
): readonly OrthogonalCharacterFactor[] {
  const { lambda, minus } = spectrum.order;
  if (lambda.length === 0) {
    return free;
  }
  const sign = (spectrum.coveringSign * minus) as Sign;
  return [{ degree: 1, sign, partition: lambda, character: 'x' }, ...free];
}

function vectorSums(
  spectrum: ExchangeSpectrum,
  point: FaithfulGSpinPoint,
  free: readonly OrthogonalCharacterFactor[],
): Sum[] {
  const { order, frame, residue } = spectrum;
  const { dimension, maximumTerms } = order.domain;
  const factors = ordinarySlots(spectrum, free);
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
  let group: RootDatum | RootDatumCoset = rootdatum('so', dimension);
  if (order.form === 'nonsplit') {
    group = rootdatum('so-', dimension);
  }
  const normCondition = spinNormCondition(point.vector);
  return labels.map((label) => {
    const ordinary = orthogonalCharacterExpression(group, label, point.vector, maximumTerms);
    checkPacketOrbits(point, ordinary.parameter);
    const terms = ordinary.terms.map((term): FaithfulGSpinTerm => {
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
        powers.push({ argument: power.argument, exponent, coordinate: factors.length });
      }
      let coefficient = term.coefficient;
      if (term.quadraticMinusOne === true && order.minus === -1) {
        coefficient = polynomialCombination([[coefficient, -1]]);
      }
      return { coefficient, theta: { kind: 'theta', powers } };
    });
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
  const { order, frame, coveringSign } = spectrum;
  const { factors, weights } = ordinaryFactors(spectrum);
  let sums: readonly Sum[];
  if (coveringSign === -1 && !('matching' in order)) {
    sums = packetSums(order, point, factors, frame);
  } else {
    sums = vectorSums(spectrum, point, factors);
  }
  function substitute(p: FaithfulGSpinPower): readonly SpinPacketPower[] {
    const { argument, exponent } = p;
    const weight = weights[p.coordinate - Number(order.lambda.length > 0)];
    if (coveringSign === 1 && p.coordinate === 0 && order.lambda.length > 0) {
      return [
        {
          argument,
          exponent: new RationalLaurentPolynomial(
            exponent.numerator.mul(q.sub(order.minus)),
            4n * exponent.denominator,
          ),
        },
      ];
    }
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
