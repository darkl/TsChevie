import { CyclotomicNumber } from '../../../../../algebra/CyclotomicNumber.js';
import { CyclotomicHalfPolynomial } from '../../../../../algebra/CyclotomicHalfPolynomial.js';
import { finiteField, type FiniteField } from '../../../../../algebra/FiniteField.js';

function quadraticScale(exponent: number, power: number, squareClass: 1 | -1): number {
  return (-1) ** ((exponent - 1) * power) * squareClass ** power;
}

/** Unit of the quadratic Gauss sum. Both the prime and the extension degree
 * can be replaced by their residues modulo four. */
export function quadraticTraceUnit(
  prime: number,
  exponent: number,
  squareClass: 1 | -1,
): CyclotomicNumber {
  if (prime % 2 === 0) {
    throw new RangeError('Quadratic Gauss powers require odd characteristic');
  }
  const unit = CyclotomicNumber.of(quadraticScale(exponent, 1, squareClass));
  if (prime % 4 === 3) {
    return unit.mul(CyclotomicNumber.rootOfUnity(4, exponent));
  }
  return unit;
}

/** Absolute-trace quadratic Gauss power with the positive real square root of q kept formal. */
export function quadraticGaussPower(
  field: FiniteField,
  power: number,
  squareClass: 1 | -1,
): CyclotomicHalfPolynomial {
  const unit = quadraticTraceUnit(field.characteristic, field.exponent, squareClass);
  return new CyclotomicHalfPolynomial([unit.pow(power)], power / 2);
}

// For 1 ≤ j < d/2 the inverse pair contributes alpha^j(-1) q.
function inversePairs(
  period: bigint,
  order: number,
  power: number,
): { sign: bigint; exponent: number } {
  if (period % 2n !== 0n || period % BigInt(order) !== 0n) {
    throw new RangeError('Even-order Gauss products require an odd field and order dividing q-1');
  }
  const k = order / 2;
  const pairing = ((period / BigInt(order)) * BigInt((k * (k - 1)) / 2) * BigInt(power)) % 2n;
  return { sign: (-1n) ** pairing, exponent: (k - 1) * power };
}

/** The same absolute-trace Gauss product with its half-integral powers of q left formal. */
export function linearGaussPolynomial(
  field: FiniteField,
  order: number,
  power: number,
  squareClass: 1 | -1,
): CyclotomicHalfPolynomial {
  return determinantGaussFactor(field.q - 1n, order, power, () =>
    quadraticTraceUnit(field.characteristic, field.exponent, squareClass),
  );
}

/** The sign from inverse pairs uses only the parity of period/d.
 * For d dividing n we can use gcd(2n,q−1) in place of q−1. */
export function determinantGaussFactor(
  period: bigint,
  order: number,
  power: number,
  quadratic: () => CyclotomicNumber,
): CyclotomicHalfPolynomial {
  const shift = ((order - 1) * power) / 2;
  if (order % 2 !== 0) {
    return new CyclotomicHalfPolynomial([1], shift);
  }
  const pairs = inversePairs(period, order, power);
  return new CyclotomicHalfPolynomial([quadratic().pow(power).mul(pairs.sign)], shift);
}

/** Product of all nontrivial order-d Gauss sums for the absolute-trace additive character.
 * Pair inverse characters first. Hasse–Davenport gives the quadratic sum over extensions. */
export function linearGaussProduct(
  fieldSize: bigint,
  order: number,
  power: number,
  squareClass: 1 | -1,
  maximumTerms: number,
): CyclotomicNumber {
  if (order % 2 !== 0) {
    return CyclotomicNumber.of(fieldSize ** BigInt(((order - 1) * power) / 2));
  }
  const field = finiteField(fieldSize, 0),
    p = field.characteristic;
  const pairs = inversePairs(field.q - 1n, order, power);
  const exponent = field.exponent * power;
  const scalar =
    BigInt(quadraticScale(field.exponent, power, squareClass)) *
    pairs.sign *
    fieldSize ** BigInt(pairs.exponent) *
    ((-1n) ** BigInt((p - 1) / 2) * BigInt(p)) ** BigInt(Math.floor(exponent / 2));
  if (exponent % 2 === 0) {
    return CyclotomicNumber.of(scalar);
  }
  // Only an odd remaining prime-field Gauss sum needs a cyclotomic conductor.
  if (p > maximumTerms) {
    throw new RangeError('Exact Gauss specialization exceeds maximumTerms for the prime-field sum');
  }
  const coefficients = Array<number>(p).fill(-1);
  coefficients[0] = 0;
  for (let t = 1; t < p; t++) {
    coefficients[Number((BigInt(t) * BigInt(t)) % BigInt(p))] = 1;
  }
  return new CyclotomicNumber(p, coefficients).mul(scalar);
}
