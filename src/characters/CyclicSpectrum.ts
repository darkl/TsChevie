import type { CyclotomicNumber } from '../algebra/CyclotomicNumber.js';
import { includePeriod } from '../algebra/Divisors.js';
import { lcm } from '../algebra/Rational.js';
import type { Charge } from './Types.js';

/** Sum the traces of x times zeta_r^(-j), for all j mod r, over the
 * embeddings of Q(zeta_r). A value in that field may still be represented
 * in Q(zeta_m) with m not dividing r. Trace upstairs in the common field
 * of order L and divide by its relative degree. No polynomial of order L
 * or matrix of Fourier coefficients is needed. */
function conjugateSums(x: CyclotomicNumber, r: bigint, charge: Charge): bigint[] {
  const m = BigInt(x.order),
    L = lcm(r, m);
  charge(r + m);
  const factors = new Map<bigint, bigint>();
  includePeriod(r, factors);
  includePeriod(m, factors);
  let phiR = r,
    phiL = L;
  const signed = [1n];
  for (const p of factors.keys()) {
    if (r % p === 0n) {
      phiR = (phiR / p) * (p - 1n);
    }
    phiL = (phiL / p) * (p - 1n);
    // The sign of each square-free divisor is its Möbius value.
    const count = signed.length;
    charge(BigInt(count));
    for (let i = 0; i < count; i++) {
      signed.push(-p * signed[i]);
    }
  }
  charge(BigInt(signed.length) * (r + BigInt(x.coefficients.length)));
  const sums = Array<bigint>(Number(r)).fill(0n);
  const a = L / m,
    b = L / r;
  for (const s of signed) {
    // c_L(t) = sum_{s|L, L/s|t} mu(s) L/s. Group the coefficients of
    // x by i L/m mod L/|s|, then look up j L/r in the same buckets.
    const weight = L / s;
    let modulus = weight;
    if (modulus < 0n) {
      modulus = -modulus;
    }
    const grouped = new Map<bigint, bigint>();
    for (const [i, coefficient] of x.coefficients.entries()) {
      if (coefficient.numerator !== 0n) {
        const key = (BigInt(i) * a) % modulus;
        grouped.set(key, (grouped.get(key) ?? 0n) + coefficient.toBigInt());
      }
    }
    for (let j = 0; j < sums.length; j++) {
      const key = (BigInt(j) * b) % modulus;
      sums[j] += weight * (grouped.get(key) ?? 0n);
    }
  }
  const relative = phiL / phiR;
  for (const [j, value] of sums.entries()) {
    if (value % relative !== 0n) {
      throw new RangeError('Cyclic trace is not integral in the element field');
    }
    sums[j] = value / relative;
  }
  return sums;
}

/** Inverse Fourier transform, grouped by the order r of g^k.
 * The map supplies one value at k=n/r for every r dividing n.
 * Every conjugate sum repeats with period r in the root exponent j. */
export function cyclicSpectrum(
  n: bigint,
  representatives: ReadonlyMap<bigint, CyclotomicNumber>,
  degree: bigint,
  charge: Charge,
): readonly bigint[] {
  charge(n * (BigInt(representatives.size) + 2n));
  const result = Array<bigint>(Number(n)).fill(0n);
  for (const [d, x] of representatives) {
    if (!x.isZero) {
      const sums = conjugateSums(x, n / d, charge);
      for (let j = 0; j < result.length; j++) {
        result[j] += sums[j % sums.length];
      }
    }
  }
  let total = 0n;
  for (const [j, value] of result.entries()) {
    if (value < 0n || value % n !== 0n) {
      throw new RangeError('Eigenvalue multiplicities must be nonnegative integers');
    }
    result[j] = value / n;
    total += result[j];
  }
  if (total !== degree) {
    throw new RangeError('Eigenvalue multiplicities must sum to the character degree');
  }
  return Object.freeze(result);
}
