import { integer, safeNumber } from '../algebra/Rational.js';

export function isPrime(n: number): boolean {
  if (!Number.isSafeInteger(n) || n < 2) {
    return false;
  }

  if (n % 2 === 0) {
    return n === 2;
  }

  for (let d = 3; d * d <= n; d += 2) {
    if (n % d === 0) {
      return false;
    }
  }

  return true;
}

export function validateCharacteristic(p: number): void {
  if (p !== 0 && !isPrime(p)) {
    throw new RangeError('Characteristic must be zero or a prime');
  }
}

export interface FiniteField {
  readonly q: bigint;
  readonly characteristic: number;
  readonly exponent: number;
}

export function finiteField(value: number | bigint, characteristic: number): FiniteField {
  const q = integer(value),
    n = safeNumber(q);

  if (n < 2) {
    throw new RangeError('Field size must be a prime power at least two');
  }

  let p = 2;

  if (n % 2 !== 0) {
    p = 3;

    while (p * p <= n && n % p !== 0) {
      p += 2;
    }

    if (n % p !== 0) {
      p = n;
    }
  }

  let rest = n,
    exponent = 0;

  while (rest % p === 0) {
    rest /= p;
    exponent++;
  }

  if (rest !== 1) {
    throw new RangeError('Field size must be a prime power');
  }

  if (characteristic !== 0 && characteristic !== p) {
    throw new RangeError('Field size conflicts with the recorded characteristic');
  }

  return { q, characteristic: p, exponent };
}
