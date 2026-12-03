import { Rational } from './Rational.js';

/**
 * A Q(zeta3) scalar, or a rational/integer value to lift into that field.
 */
export type Cyclotomic3Input = Cyclotomic3 | Rational | bigint | number;

/** Exact Q(zeta3), in the basis 1,zeta3 with zeta3^2 + zeta3 + 1 = 0. */
export class Cyclotomic3 {
  readonly a: Rational;
  readonly b: Rational;

  /**
   * Create a + b*zeta3 in the ordered rational basis (1,zeta3).
   * The relation zeta3^2 + zeta3 + 1 = 0 fixes all arithmetic.
   * Number coordinates must be safe integers; use Rational for fractions.
   */
  constructor(a: Rational | bigint | number = 0, b: Rational | bigint | number = 0) {
    this.a = Rational.of(a);
    this.b = Rational.of(b);
    Object.freeze(this);
  }

  /**
   * Lift a rational or integer into Q(zeta3), or return an existing immutable value.
   */
  static of(value: Cyclotomic3Input): Cyclotomic3 {
    if (value instanceof Cyclotomic3) {
      return value;
    } else {
      return new Cyclotomic3(value);
    }
  }

  /**
   * Whether both exact rational coordinates are zero.
   */
  get isZero(): boolean {
    return this.a.numerator === 0n && this.b.numerator === 0n;
  }

  /**
   * Whether the zeta3 coordinate is zero, so conversion to Rational is exact.
   */
  get isRational(): boolean {
    return this.b.numerator === 0n;
  }

  /**
   * Add the two rational basis coordinates exactly; rational scalars have b=0.
   */
  add(value: Cyclotomic3Input): Cyclotomic3 {
    const x = Cyclotomic3.of(value);

    return new Cyclotomic3(this.a.add(x.a), this.b.add(x.b));
  }

  /**
   * Return the additive inverse in the same ordered basis (1,zeta3).
   */
  neg(): Cyclotomic3 {
    return new Cyclotomic3(this.a.neg(), this.b.neg());
  }

  /**
   * Return this - value exactly in Q(zeta3).
   */
  sub(value: Cyclotomic3Input): Cyclotomic3 {
    return this.add(Cyclotomic3.of(value).neg());
  }

  /**
   * Multiply and reduce every zeta3^2 using zeta3^2 = -1 - zeta3.
   */
  mul(value: Cyclotomic3Input): Cyclotomic3 {
    const x = Cyclotomic3.of(value),
      bd = this.b.mul(x.b);

    return new Cyclotomic3(this.a.mul(x.a).sub(bd), this.a.mul(x.b).add(this.b.mul(x.a)).sub(bd));
  }

  /**
   * Apply complex conjugation algebraically: a+b*zeta3 becomes (a-b)-b*zeta3.
   */
  conjugate(): Cyclotomic3 {
    return new Cyclotomic3(this.a.sub(this.b), this.b.neg());
  }

  /**
   * Return the rational field norm a^2-a*b+b^2, the product with the conjugate.
   */
  norm(): Rational {
    return this.a.mul(this.a).sub(this.a.mul(this.b)).add(this.b.mul(this.b));
  }

  /**
   * Divide exactly using the conjugate and rational norm.
   * @throws RangeError if the divisor is zero.
   */
  div(value: Cyclotomic3Input): Cyclotomic3 {
    const x = Cyclotomic3.of(value);

    if (x.isZero) {
      throw new RangeError('Cyclotomic division by zero');
    }

    const numerator = this.mul(x.conjugate()),
      denominator = x.norm();

    return new Cyclotomic3(numerator.a.div(denominator), numerator.b.div(denominator));
  }

  /**
   * Return the exact safe integer power; negative exponents use the inverse.
   * @throws RangeError for an unsafe/nonintegral exponent or a negative power of zero.
   */
  pow(exponent: number): Cyclotomic3 {
    if (!Number.isSafeInteger(exponent)) {
      throw new RangeError('Cyclotomic power must be a safe integer');
    }

    let n = Math.abs(exponent);
    let base: Cyclotomic3 = this;

    if (exponent < 0) {
      base = ONE.div(this);
    }

    let result = ONE;

    while (n !== 0) {
      if (n % 2 !== 0) {
        result = result.mul(base);
      }

      n = Math.floor(n / 2);

      if (n !== 0) {
        base = base.mul(base);
      }
    }

    return result;
  }

  /**
   * Compare the normalized rational coordinates exactly, lifting scalar inputs.
   */
  equals(value: Cyclotomic3Input): boolean {
    const x = Cyclotomic3.of(value);

    return this.a.equals(x.a) && this.b.equals(x.b);
  }

  /**
   * Return the rational coordinate if the zeta3 coefficient vanishes.
   * @throws RangeError for a non-rational cyclotomic value.
   */
  toRational(): Rational {
    if (!this.isRational) {
      throw new RangeError('Cyclotomic value is not rational');
    }

    return this.a;
  }

  /**
   * Convert only a rational integer to bigint.
   * @throws RangeError for non-rational or nonintegral values; no approximation is used.
   */
  toBigInt(): bigint {
    return this.toRational().toBigInt();
  }

  /**
   * Serialize {a,b} as reduced rational strings in the fixed basis (1,zeta3).
   */
  toJSON(): { a: string; b: string } {
    return { a: this.a.toString(), b: this.b.toString() };
  }

  /**
   * Format the exact rational coordinates with the ASCII name zeta3.
   */
  toString(): string {
    if (this.isRational) {
      return this.a.toString();
    }

    let absolute = this.b;
    let leadingSign = '';
    let separatingSign = '+';

    if (this.b.numerator < 0n) {
      absolute = this.b.neg();
      leadingSign = '-';
      separatingSign = '-';
    }

    let term = 'zeta3';

    if (!absolute.equals(1)) {
      term = `${absolute}*zeta3`;
    }

    if (this.a.numerator === 0n) {
      return `${leadingSign}${term}`;
    }

    return `${this.a} ${separatingSign} ${term}`;
  }
}

const ONE = new Cyclotomic3(1);
/**
 * Primitive cubic root of unity represented exactly by coordinates (0,1).
 */
export const zeta3 = new Cyclotomic3(0, 1);
