import { Rational } from '../../../../algebra/Rational.js';
import { finiteField } from '../../../FiniteField.js';
import { checkedSign } from '../signed/SignedSpinDomain.js';
import type { Sign } from '../signed/SignedSpinTypes.js';
import { CyclotomicHalfPolynomial as Polynomial } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { CyclotomicNumber } from '../../../../algebra/CyclotomicNumber.js';
import type { Pair } from '../orthogonal-return/OrthogonalReturnTypes.js';

/** Frobenius acts on both factors by v^volume z^kernel in the selected Levi. */
export interface HalfSpinObstruction {
  /** Coset of the rational Spin image. */
  readonly volume: 0 | 1;
  /** Simultaneous vector-kernel obstruction, independent of the volume coset. */
  readonly kernel: 0 | 1;
}

/** A selected GL or unitary space, before removing the geometric centre d. */
export interface HalfSpinDeterminant {
  /** Field degree of the return and its linear (+1) or unitary (−1) sign. */
  readonly degree: number;
  readonly sign: Sign;
  /** Even dimension over the return field. */
  readonly dimension: number;
  /** Phase of the determinant of the selected element y. */
  readonly determinant: Rational;
}

/**
 * Test whether the half determinant lifts on the selected free summand.
 * Remove d^e first. Its determinant contributes j times the parity of the return
 * degree on a space of dimension 2j. The same sign occurs on the residual summand.
 * @example
 * const a={degree:1,sign:1,dimension:2,determinant:new Rational(1,4)} as const;
 * halfSpinObstruction(5,0,[a]).kernel; // 1
 */
export function halfSpinObstruction(
  fieldSize: number | bigint,
  volume: 0 | 1,
  free: readonly HalfSpinDeterminant[],
): HalfSpinObstruction {
  const field = finiteField(fieldSize, 0);
  if (field.characteristic === 2 || (volume !== 0 && volume !== 1)) {
    throw new RangeError('Use an odd field and the volume coset 0 or 1');
  }
  let parity = 0n;
  for (const { degree, sign, dimension, determinant } of free) {
    checkedSign(sign, 'Free return sign');
    if (
      !Number.isSafeInteger(degree) ||
      degree < 1 ||
      !Number.isSafeInteger(dimension) ||
      dimension < 2 ||
      dimension % 2 !== 0
    ) {
      throw new RangeError('Use a positive degree and positive even dimension');
    }
    const power = determinant.mul(BigInt(sign) * field.q ** BigInt(degree) - 1n);
    if (power.denominator !== 1n) {
      throw new RangeError('Determinant outside its rational return torus');
    }
    parity += power.numerator - BigInt(volume * (degree % 2) * (dimension / 2));
  }
  let kernel: 0 | 1 = 0;
  if (parity % 2n !== 0n) {
    kernel = 1;
  }
  return Object.freeze({ volume, kernel });
}

/** The common scalar multiplying both factorwise products, including the zero coset. */
export function leviExtension(
  bits: HalfSpinObstruction,
  gamma: CyclotomicNumber,
): CyclotomicNumber {
  const { volume, kernel } = bits;
  if ((volume !== 0 && volume !== 1) || (kernel !== 0 && kernel !== 1)) {
    throw new RangeError('Supply both binary Levi obstructions');
  }
  if (kernel === 1) {
    return CyclotomicNumber.of(0);
  }
  if (volume === 1) {
    return gamma;
  }
  return CyclotomicNumber.of(1);
}

/**
 * The ordered quotient-Levi characters of (34.2), before ambient induction.
 * Use the free pair at d^(−e)y and the residual extensions at the same
 * marked lift of x. The free scalar γ is the pairing at d in this frame.
 * @example
 * const one = new CyclotomicHalfPolynomial([1]);
 * const pair = [one,one] as const;
 * halfSpinLeviValues({volume:0,kernel:1},pair,pair,CyclotomicNumber.of(1))[0].isZero; // true
 */
export function halfSpinLeviValues(
  bits: HalfSpinObstruction,
  free: Pair,
  residual: Pair,
  gamma: CyclotomicNumber,
): Pair {
  const weight = leviExtension(bits, gamma);
  if (weight.isZero) {
    const zero = new Polynomial([]);
    return Object.freeze([zero, zero]);
  }
  function tensor(index: 0 | 1): Polynomial {
    return free[0]
      .mul(residual[index])
      .add(free[1].mul(residual[1 - index]))
      .scale(weight);
  }
  return Object.freeze([tensor(0), tensor(1)]);
}
