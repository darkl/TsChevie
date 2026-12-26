import { CyclotomicHalfPolynomial as Polynomial } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { q } from '../../../../algebra/LaurentPolynomial.js';
import { RationalLaurentPolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import { polynomialCombination } from '../../../green/GreenKernel.js';
import { symbolicConstant } from '../../symbolic/SymbolicElements.js';
import { determinantSources, type SourceCoefficient } from '../paired/PairedLinear.js';
import { checkedSign } from '../signed/SignedSpinDomain.js';
import type { PacketVector } from '../spin-packets/PacketShape.js';
import type { FaithfulSpinPacketTerm, SpinPacketPower } from '../spin-packets/PacketTerms.js';
import { compressedLinearTerms } from '../type-a/ordered/OrderedTracePolynomial.js';
import {
  linearTraceStatistics,
  unitaryRegularSign,
  unitaryTraceWeight,
} from '../type-a/ordered/TraceWeights.js';
import type {
  SignedSpinPacketPoint,
  ExchangedSpinStart,
  ExchangeSpectrum,
} from './ExchangeSpectrum.js';

/** Invert the compressed trace with the common determinant twist factored out.
 * After compression there is one degree-one dual factor. Its torus monomial
 * depends only on the determinant, hence is constant across the Green matrix. */
export function exchangeSources(
  spectrum: ExchangeSpectrum,
  point: SignedSpinPacketPoint,
  block: number,
  primaries: readonly ExchangedSpinStart[],
): readonly SourceCoefficient[] {
  const row = spectrum.rows[block];
  const { maximumTerms } = spectrum.order.domain;
  return determinantSources(row, primaries, maximumTerms, (shape, partitions) => {
    if (point.cut === undefined) {
      throw new RangeError('Supply the marked determinant cut for each exchanged return');
    }
    const cut = checkedSign(point.cut({ block, primaries, partitions }), 'Determinant cut mark');
    const { primary, terms } = compressedLinearTerms(
      row.smaller,
      primaries,
      shape,
      maximumTerms,
      row.sign,
    );
    const ordinary = Polynomial.of(polynomialCombination(terms.map((t) => [t.coefficient, 1])));
    if (row.sign === 1) {
      const { k, b } = linearTraceStatistics(primary);
      return ordinary.shift(k + row.size / 2).scale(cut * (-1) ** b);
    }
    const { shift, sign, regularScalar } = unitaryTraceWeight(
      2 * row.size,
      2,
      primary,
      row.character,
      row.smaller,
    );
    const regular = unitaryRegularSign(regularScalar, row.fieldModuloFour);
    return ordinary
      .shift(shift + Number(regularScalar.quadraticGauss) / 2)
      .scale(cut * sign * Number(regular));
  });
}

/** Combine the compressed residue with the spin lift of the doubled determinant.
 * In turns the weight is ε(2k+b−mR)+(Q−ε)/2, R=(Q−1)/(q−1).
 * The auxiliary extension cancels before the Green inversion. */
export function determinantPhase(
  spectrum: ExchangeSpectrum,
  vector: PacketVector,
  starts: readonly ExchangedSpinStart[],
  absoluteGauss: boolean = spectrum.absoluteGauss,
): FaithfulSpinPacketTerm['theta'] {
  const powers: SpinPacketPower[] = [];
  for (const f of starts) {
    const row = spectrum.rows[f.block];
    const b = vector.primary[f.primary];
    let argument;
    if ('eigenvalue' in b) {
      if (b.eigenvalue === 1) {
        continue;
      }
      argument = symbolicConstant(-1).expression;
    } else {
      argument = b.element.expression;
    }
    const Q = q.pow(row.degree);
    const step = Q.mul(row.sign);
    const norm = Q.sub(1).divExact(q.sub(1));
    let determinant = step
      .pow(f.degree)
      .sub(1)
      .divExact(step.sub(1))
      .mul(f.size)
      .mul(q.pow(f.power));
    if (f.inverse) {
      determinant = determinant.mul(-1);
    }
    const affine = norm
      .mul(-spectrum.condition.multiplierExponent)
      .add(Number(row.exchanged))
      .mul(2 * row.sign)
      .add(row.modulus);
    powers.push({ argument, exponent: new RationalLaurentPolynomial(determinant.mul(affine), 2) });
    if (!('eigenvalue' in b)) {
      powers.push({
        argument,
        coordinate: f.block,
        exponent: new RationalLaurentPolynomial(determinant.mul(2 * row.sign)),
      });
    }
  }
  if (absoluteGauss) {
    return { kind: 'theta', powers, absoluteGauss: true };
  }
  return { kind: 'theta', powers };
}
