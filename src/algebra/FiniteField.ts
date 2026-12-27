import { integer, safeNumber } from './Rational.js';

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

const smallPrimes = [2n, 3n, 5n, 7n, 11n, 13n, 17n, 19n, 23n, 29n, 31n, 37n];

// n is odd and coprime to the small primes. The first twelve strong tests
// are conclusive below ψ₁₂ (Sorenson–Webster, Theorem 1.1, arXiv:1509.00864).
// Beyond that range retain an exact fallback, never a probable-prime answer.
function primeBase(n: bigint): boolean {
  let d = n - 1n;
  while (d % 2n === 0n) {
    d /= 2n;
  }
  for (const base of smallPrimes) {
    let x = 1n;
    let a = base;
    for (let k = d; k > 0n; k /= 2n) {
      if (k % 2n !== 0n) {
        x = (x * a) % n;
      }
      a = (a * a) % n;
    }
    if (x === 1n) {
      continue;
    }
    for (let k = 2n * d; k < n - 1n && x !== n - 1n; k *= 2n) {
      x = (x * x) % n;
    }
    if (x !== n - 1n) {
      return false;
    }
  }
  if (n >= 318665857834031151167461n) {
    for (let p = 41n; p * p <= n; p += 2n) {
      if (n % p === 0n) {
        return false;
      }
    }
  }
  return true;
}

// Exact binary search. A rounded floating-point root can change the field branch.
function root(q: bigint, bits: number, degree: number): bigint | undefined {
  let low = 41n;
  let high = 1n << BigInt(Math.ceil(bits / degree));
  while (low < high) {
    const mid = (low + high) / 2n;
    const power = mid ** BigInt(degree);
    if (power === q) {
      return mid;
    }
    if (power < q) {
      low = mid + 1n;
    } else {
      high = mid;
    }
  }
  return undefined;
}

interface PrimePower {
  readonly characteristic: bigint;
  readonly exponent: number;
}

function decompose(q: bigint): PrimePower {
  for (const p of smallPrimes) {
    if (q % p === 0n) {
      let rest = q;
      let exponent = 0;
      while (rest % p === 0n) {
        rest /= p;
        exponent++;
      }
      if (rest !== 1n) {
        throw new RangeError('Field size must be a prime power');
      }
      return { characteristic: p, exponent };
    }
  }

  // A proper power has a prime divisor of its exponent. Its base exceeds 2⁵.
  const bits = q.toString(2).length;
  for (let d = 2; 5 * d < bits; d++) {
    if (!isPrime(d)) {
      continue;
    }
    const v = root(q, bits, d);
    if (v !== undefined) {
      const { characteristic, exponent } = decompose(v);
      return { characteristic, exponent: d * exponent };
    }
  }
  if (!primeBase(q)) {
    throw new RangeError('Field size must be a prime power');
  }
  return { characteristic: q, exponent: 1 };
}

// Table and catalog evaluation typically ask for the same field on each entry.
let previous: { q: bigint; value: PrimePower } | undefined;

/** Validate q=p^f with no conversion of the size or the prime to a JS number. */
export function primePower(q: bigint): PrimePower {
  if (q < 2n) {
    throw new RangeError('Field size must be a prime power at least two');
  }
  if (previous?.q !== q) {
    previous = { q, value: Object.freeze(decompose(q)) };
  }
  return previous.value;
}

/** Validate an extension field for APIs with a numeric characteristic and bigint size. */
export function finiteField(value: number | bigint, characteristic: number): FiniteField {
  const q = integer(value);
  const { characteristic: p, exponent } = primePower(q);
  if (characteristic !== 0 && characteristic !== Number(p)) {
    throw new RangeError('Field size conflicts with the recorded characteristic');
  }

  return { q, characteristic: safeNumber(p), exponent };
}
