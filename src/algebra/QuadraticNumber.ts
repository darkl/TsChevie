import { Rational, integer } from './Rational.js';

/** An exact quadratic value or a rational scalar lifted into its field. */
export type QuadraticInput = QuadraticNumber | Rational | bigint | number;

const decompositions = new Map<bigint, readonly [bigint, bigint]>();

// Newton iteration uses integer division throughout, including beyond number precision.
function integerSquareRoot(n: bigint): bigint {
  let x = n;
  let next = (x + 1n) / 2n;

  while (next < x) {
    x = next;
    next = (x + n / x) / 2n;
  }

  return x;
}

// Return s,d with n=s^2*d and squarefree d. Cache the few field radicands used
// across a table; the perfect-square shortcut handles arbitrarily large squares.
function squarefree(n: bigint): readonly [bigint, bigint] {
  const cached = decompositions.get(n);

  if (cached) {
    return cached;
  }

  const root = integerSquareRoot(n);
  let scale = 1n;
  let radicand = n;

  if (root * root === n) {
    scale = root;
    radicand = 1n;
  } else {
    for (let factor = 2n; factor * factor <= radicand; factor++) {
      while (radicand % (factor * factor) === 0n) {
        scale *= factor;
        radicand /= factor * factor;
      }
    }
  }

  const result = Object.freeze([scale, radicand] as const);
  decompositions.set(n, result);

  return result;
}

/** Immutable a+b*sqrt(d), with exact rational coordinates and the positive real square root. */
export class QuadraticNumber {
  readonly a: Rational;
  readonly b: Rational;
  readonly radicand: bigint;

  /**
   * Create a+b*sqrt(radicand). Square factors enter b; rational results use d=1 and b=0.
   * Number inputs must be safe integers. Factorization of nonsquare radicands uses trial division.
   * @throws RangeError for a nonpositive radicand or an unsafe integer input.
   * @example new QuadraticNumber(0, 1, 12).toJSON(); // {a:"0", b:"2", radicand:"3"}
   */
  constructor(
    a: Rational | bigint | number = 0,
    b: Rational | bigint | number = 0,
    radicand: bigint | number = 1,
  ) {
    let rational = Rational.of(a);
    let radical = Rational.of(b);
    let d = integer(radicand);

    if (d <= 0n) {
      throw new RangeError('A real quadratic radicand must be positive');
    }

    if (radical.equals(0)) {
      d = 1n;
    } else {
      const [scale, reduced] = squarefree(d);
      d = reduced;
      radical = radical.mul(scale);

      if (d === 1n) {
        rational = rational.add(radical);
        radical = Rational.of(0);
      }
    }

    this.a = rational;
    this.b = radical;
    this.radicand = d;
    Object.freeze(this);
  }

  /** Lift a rational scalar, or return an immutable quadratic value unchanged. */
  static of(value: QuadraticInput): QuadraticNumber {
    if (value instanceof QuadraticNumber) {
      return value;
    }

    return new QuadraticNumber(value);
  }

  /** Whether the radical coordinate is zero after normalization. */
  get isRational(): boolean {
    return this.b.equals(0);
  }

  private field(other: QuadraticNumber): bigint {
    if (this.isRational) {
      return other.radicand;
    }

    if (!other.isRational && this.radicand !== other.radicand) {
      throw new RangeError('Quadratic arithmetic requires a common field');
    }

    return this.radicand;
  }

  /** Add a value in the same quadratic field; rational scalars belong to every field. */
  add(value: QuadraticInput): QuadraticNumber {
    const other = QuadraticNumber.of(value);

    return new QuadraticNumber(this.a.add(other.a), this.b.add(other.b), this.field(other));
  }

  /** Return the exact additive inverse in the same real embedding. */
  neg(): QuadraticNumber {
    return new QuadraticNumber(this.a.neg(), this.b.neg(), this.radicand);
  }

  /** Subtract a rational scalar or a value in the same quadratic field. */
  sub(value: QuadraticInput): QuadraticNumber {
    return this.add(QuadraticNumber.of(value).neg());
  }

  /** Multiply in a common quadratic field, using sqrt(d)^2=d. */
  mul(value: QuadraticInput): QuadraticNumber {
    const other = QuadraticNumber.of(value);
    const d = this.field(other);

    return new QuadraticNumber(
      this.a.mul(other.a).add(this.b.mul(other.b).mul(d)),
      this.a.mul(other.b).add(this.b.mul(other.a)),
      d,
    );
  }

  /** Divide by a nonzero value in a common quadratic field, using its conjugate and norm. */
  div(value: QuadraticInput): QuadraticNumber {
    const other = QuadraticNumber.of(value);
    const d = this.field(other);
    const norm = other.a.mul(other.a).sub(other.b.mul(other.b).mul(d));

    return new QuadraticNumber(
      this.a.mul(other.a).sub(this.b.mul(other.b).mul(d)).div(norm),
      this.b.mul(other.a).sub(this.a.mul(other.b)).div(norm),
      d,
    );
  }

  /** Compare normalized exact values; distinct nonrational quadratic fields compare unequal. */
  equals(value: QuadraticInput): boolean {
    const other = QuadraticNumber.of(value);

    return this.radicand === other.radicand && this.a.equals(other.a) && this.b.equals(other.b);
  }

  /** Return an exact integer; throw RangeError for a radical or a nonintegral rational. */
  toBigInt(): bigint {
    if (!this.isRational) {
      throw new RangeError('Expected an integer');
    }

    return this.a.toBigInt();
  }

  /** Serialize reduced rational coordinates in the basis (1,sqrt(d)), with positive squarefree d. */
  toJSON(): { a: string; b: string; radicand: string } {
    return { a: String(this.a), b: String(this.b), radicand: String(this.radicand) };
  }

  /** Format exact rational coordinates and the positive radical; use toJSON for canonical storage. */
  toString(): string {
    if (this.isRational) {
      return String(this.a);
    }

    return `${this.a} + (${this.b})*sqrt(${this.radicand})`;
  }
}
