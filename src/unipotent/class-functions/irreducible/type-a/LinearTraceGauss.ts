import { CyclotomicNumber } from '../../../../algebra/CyclotomicNumber.js';
import { CyclotomicHalfPolynomial } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { finiteField, type FiniteField } from '../../../../algebra/FiniteField.js';

function quadraticScale(field: FiniteField, power: number, squareClass: 1 | -1): number {
  return (-1) ** ((field.exponent - 1) * power) * squareClass ** power;
}

/** Absolute-trace quadratic Gauss power with the positive real square root of q kept formal. */
export function quadraticGaussPower(
  field: FiniteField,
  power: number,
  squareClass: 1 | -1,
): CyclotomicHalfPolynomial {
  if (field.characteristic === 2) {
    throw new RangeError('Quadratic Gauss powers require odd characteristic');
  }
  let coefficient = CyclotomicNumber.of(quadraticScale(field, power, squareClass));
  if (field.characteristic % 4 === 3) {
    coefficient = coefficient.mul(CyclotomicNumber.rootOfUnity(4, field.exponent * power));
  }
  return new CyclotomicHalfPolynomial([coefficient], power / 2);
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
  if (p === 2 || (fieldSize - 1n) % BigInt(order) !== 0n) {
    throw new RangeError('Even-order Gauss products require an odd field and order dividing q-1');
  }
  const k = order / 2,
    exponent = field.exponent * power;
  const sign = quadraticScale(field, power, squareClass);
  const pairing =
    (((fieldSize - 1n) / BigInt(order)) * BigInt((k * (k - 1)) / 2) * BigInt(power)) % 2n;
  const scalar =
    BigInt(sign) *
    (-1n) ** pairing *
    fieldSize ** BigInt((k - 1) * power) *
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
