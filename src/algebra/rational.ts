/** Exact fractions used for lattice changes and fundamental weights. */
export class Rational {
  readonly numerator: bigint;
  readonly denominator: bigint;

  constructor(numerator: bigint | number, denominator: bigint | number = 1n) {
    let n = integer(numerator),
      d = integer(denominator);
    if (d === 0n) throw new RangeError('A denominator must be nonzero');
    if (d < 0n) {
      n = -n;
      d = -d;
    }
    const g = gcd(n, d);
    this.numerator = n / g;
    this.denominator = d / g;
    Object.freeze(this);
  }

  static of(x: Rational | bigint | number): Rational {
    return x instanceof Rational ? x : new Rational(x);
  }

  add(value: Rational | bigint | number): Rational {
    const x = Rational.of(value);
    return new Rational(
      this.numerator * x.denominator + x.numerator * this.denominator,
      this.denominator * x.denominator,
    );
  }
  neg(): Rational {
    return new Rational(-this.numerator, this.denominator);
  }
  sub(x: Rational | bigint | number): Rational {
    return this.add(Rational.of(x).neg());
  }
  mul(value: Rational | bigint | number): Rational {
    const x = Rational.of(value);
    return new Rational(this.numerator * x.numerator, this.denominator * x.denominator);
  }
  div(value: Rational | bigint | number): Rational {
    const x = Rational.of(value);
    return new Rational(this.numerator * x.denominator, this.denominator * x.numerator);
  }
  equals(value: Rational | bigint | number): boolean {
    const x = Rational.of(value);
    return this.numerator === x.numerator && this.denominator === x.denominator;
  }
  toString(): string {
    return this.denominator === 1n
      ? String(this.numerator)
      : `${this.numerator}/${this.denominator}`;
  }
  toJSON(): string {
    return this.toString();
  }
  /** Approximation for display; arithmetic remains exact. */
  toNumber(): number {
    return Number(this.numerator) / Number(this.denominator);
  }
  toBigInt(): bigint {
    if (this.denominator !== 1n) throw new RangeError('Expected an integer');
    return this.numerator;
  }
}

export function integer(x: bigint | number): bigint {
  if (typeof x === 'bigint') return x;
  if (!Number.isSafeInteger(x)) throw new RangeError('Expected a safe integer');
  return BigInt(x);
}
export function gcd(a: bigint, b: bigint): bigint {
  a = a < 0n ? -a : a;
  b = b < 0n ? -b : b;
  while (b) [a, b] = [b, a % b];
  return a;
}
export function lcm(a: bigint, b: bigint): bigint {
  return a === 0n || b === 0n ? 0n : (a / gcd(a, b)) * b;
}
export function safeNumber(n: bigint): number {
  const result = Number(n);
  if (!Number.isSafeInteger(result))
    throw new RangeError('Integer exceeds JavaScript safe precision');
  return result;
}
