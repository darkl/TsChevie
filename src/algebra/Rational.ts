/** Exact fractions used for lattice changes and fundamental weights. */
export class Rational {
  readonly numerator: bigint;
  readonly denominator: bigint;

  /**
   * Create a reduced fraction with a positive denominator.
   * Number arguments must be safe integers; use bigint for larger values.
   * @throws RangeError if the denominator is zero or a number is not a safe integer.
   * @example new Rational(6, -8).toString(); // "-3/4"
   */
  constructor(numerator: bigint | number, denominator: bigint | number = 1n) {
    let n = integer(numerator),
      d = integer(denominator);

    if (d === 0n) {
      throw new RangeError('A denominator must be nonzero');
    }

    if (d < 0n) {
      n = -n;
      d = -d;
    }

    const g = gcd(n, d);
    this.numerator = n / g;
    this.denominator = d / g;
    Object.freeze(this);
  }

  /**
   * Lift an integer to a rational, or return an existing immutable Rational unchanged.
   */
  static of(x: Rational | bigint | number): Rational {
    if (x instanceof Rational) {
      return x;
    } else {
      return new Rational(x);
    }
  }

  /**
   * Return this + value as a reduced fraction; integer arguments are lifted exactly.
   */
  add(value: Rational | bigint | number): Rational {
    const x = Rational.of(value);

    return new Rational(
      this.numerator * x.denominator + x.numerator * this.denominator,
      this.denominator * x.denominator,
    );
  }

  /**
   * Return the additive inverse, with the denominator still positive.
   */
  neg(): Rational {
    return new Rational(-this.numerator, this.denominator);
  }

  /**
   * Return this - x as an exact reduced fraction.
   */
  sub(x: Rational | bigint | number): Rational {
    return this.add(Rational.of(x).neg());
  }

  /**
   * Return this * value as an exact reduced fraction.
   */
  mul(value: Rational | bigint | number): Rational {
    const x = Rational.of(value);

    return new Rational(this.numerator * x.numerator, this.denominator * x.denominator);
  }

  /**
   * Return this / value exactly.
   * @throws RangeError if value is zero.
   */
  div(value: Rational | bigint | number): Rational {
    const x = Rational.of(value);

    return new Rational(this.numerator * x.denominator, this.denominator * x.numerator);
  }

  /**
   * Compare exact rational values after lifting an integer argument; no tolerance is used.
   */
  equals(value: Rational | bigint | number): boolean {
    const x = Rational.of(value);

    return this.numerator === x.numerator && this.denominator === x.denominator;
  }

  /**
   * Format a reduced integer or fraction, such as "3" or "-2/5".
   */
  toString(): string {
    if (this.denominator === 1n) {
      return String(this.numerator);
    } else {
      return `${this.numerator}/${this.denominator}`;
    }
  }

  /**
   * Serialize the exact reduced fraction as a string, preserving bigint precision.
   */
  toJSON(): string {
    return this.toString();
  }

  /** Approximation for display; arithmetic remains exact. */
  toNumber(): number {
    return Number(this.numerator) / Number(this.denominator);
  }

  /**
   * Return the integer numerator when the denominator is one.
   * @throws RangeError for a nonintegral rational; no rounding is performed.
   */
  toBigInt(): bigint {
    if (this.denominator !== 1n) {
      throw new RangeError('Expected an integer');
    }

    return this.numerator;
  }
}

/** Return the canonical bigint modular inverse; throw Error when the residue is not invertible. */
export function modularInverse(a: bigint, m: bigint): bigint {
  let b = m,
    u = 1n,
    v = 0n;
  a = ((a % m) + m) % m;

  while (b !== 0n) {
    const t = a / b;
    [a, b] = [b, a - t * b];
    [u, v] = [v, u - t * v];
  }

  if (a !== 1n) {
    throw new Error('Noninvertible residue');
  }

  return ((u % m) + m) % m;
}

export function integer(x: bigint | number): bigint {
  if (typeof x === 'bigint') {
    return x;
  }

  if (!Number.isSafeInteger(x)) {
    throw new RangeError('Expected a safe integer');
  }

  return BigInt(x);
}

export function gcd(a: bigint, b: bigint): bigint {
  if (a < 0n) {
    a = -a;
  }

  if (b < 0n) {
    b = -b;
  }

  while (b !== 0n) {
    [a, b] = [b, a % b];
  }

  return a;
}

export function lcm(a: bigint, b: bigint): bigint {
  if (a === 0n || b === 0n) {
    return 0n;
  } else {
    return (a / gcd(a, b)) * b;
  }
}

export function safeNumber(n: bigint): number {
  const result = Number(n);

  if (!Number.isSafeInteger(result)) {
    throw new RangeError('Integer exceeds JavaScript safe precision');
  }

  return result;
}

/** Common order of two subgroups of a cyclic group. */
export function common(a: number, b: number): number {
  return Number(gcd(integer(a), integer(b)));
}
