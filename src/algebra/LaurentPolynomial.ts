import { Rational, integer } from './Rational.js';

/**
 * An integer Laurent polynomial or an integer scalar interpreted as a constant.
 */
export type PolynomialInput = LaurentPolynomial | bigint | number;

/** An immutable Laurent polynomial in the field-size variable q, with exact integer coefficients. */
export class LaurentPolynomial {
  readonly coefficients: readonly bigint[];
  readonly valuation: number;

  /**
   * Create sum(coefficients[i] * q^(valuation+i)) over the integers.
   * Coefficients are in ascending exponent order; leading and trailing zeros are removed.
   * The zero polynomial has an empty coefficient array and valuation zero.
   * @throws RangeError for unsafe integer coefficients or exponents.
   * @example new LaurentPolynomial([2, 0, 3], -1).toString(); // "3q + 2q^-1"
   */
  constructor(coefficients: readonly (bigint | number)[], valuation: number = 0) {
    if (!Number.isSafeInteger(valuation)) {
      throw new RangeError('Polynomial valuation must be an integer');
    }

    const c = coefficients.map(integer);
    let first = 0,
      last = c.length;

    while (first < last && c[first] === 0n) {
      first++;
    }

    while (last > first && c[last - 1] === 0n) {
      last--;
    }

    this.coefficients = Object.freeze(c.slice(first, last));

    if (first === last) {
      this.valuation = 0;
    } else {
      this.valuation = valuation + first;
    }

    if (
      (!this.isZero && !Number.isSafeInteger(this.valuation + (this.coefficients.length - 1))) ||
      !Number.isSafeInteger(this.valuation)
    ) {
      throw new RangeError('Polynomial valuation exceeds safe precision');
    }

    Object.freeze(this);
  }

  /**
   * Lift an integer to a constant polynomial, or return an existing immutable polynomial.
   */
  static of(x: PolynomialInput): LaurentPolynomial {
    if (x instanceof LaurentPolynomial) {
      return x;
    } else {
      return new LaurentPolynomial([x]);
    }
  }

  /**
   * Whether every coefficient is zero, represented by an empty normalized array.
   */
  get isZero(): boolean {
    return this.coefficients.length === 0;
  }

  /**
   * Largest exponent with nonzero coefficient; negative infinity for the zero polynomial.
   */
  get degree(): number {
    if (this.isZero) {
      return -Infinity;
    } else {
      return this.valuation + (this.coefficients.length - 1);
    }
  }

  /**
   * Return the coefficient of q^exponent, or 0n outside the stored exponent range.
   */
  coefficient(exponent: number): bigint {
    return this.coefficients[exponent - this.valuation] ?? 0n;
  }

  /**
   * Return the exact sum, aligning the two Laurent exponent ranges; scalars are constants.
   */
  add(value: PolynomialInput): LaurentPolynomial {
    const b = LaurentPolynomial.of(value);

    if (this.isZero) {
      return b;
    }

    if (b.isZero) {
      return this;
    }

    const v = Math.min(this.valuation, b.valuation),
      d = Math.max(this.degree, b.degree);

    return new LaurentPolynomial(
      Array.from({ length: d - v + 1 }, (_, i) => this.coefficient(v + i) + b.coefficient(v + i)),
      v,
    );
  }

  /**
   * Return the coefficientwise additive inverse without changing the variable q.
   */
  neg(): LaurentPolynomial {
    return new LaurentPolynomial(
      this.coefficients.map((x) => -x),
      this.valuation,
    );
  }

  /**
   * Return this - value over Z[q,q^-1]; an integer value is a constant polynomial.
   */
  sub(value: PolynomialInput): LaurentPolynomial {
    return this.add(LaurentPolynomial.of(value).neg());
  }

  /**
   * Multiply exactly by coefficient convolution, adding the Laurent valuations.
   */
  mul(value: PolynomialInput): LaurentPolynomial {
    const b = LaurentPolynomial.of(value);

    if (this.isZero || b.isZero) {
      return ZERO;
    }

    const c = Array<bigint>(this.coefficients.length + b.coefficients.length - 1).fill(0n);

    for (let i = 0; i < this.coefficients.length; i++) {
      for (let j = 0; j < b.coefficients.length; j++) {
        c[i + j] += this.coefficients[i] * b.coefficients[j];
      }
    }

    return new LaurentPolynomial(c, this.valuation + b.valuation);
  }

  /**
   * Return q^exponent times this polynomial; negative shifts are allowed.
   * @throws RangeError if the resulting exponents are not safe integers.
   */
  shift(exponent: number): LaurentPolynomial {
    return new LaurentPolynomial(this.coefficients, this.valuation + exponent);
  }

  /**
   * Raise the polynomial to a nonnegative safe integer power; exponent zero returns 1.
   * @throws RangeError for a negative, fractional or unsafe exponent.
   */
  pow(exponent: number): LaurentPolynomial {
    if (!Number.isSafeInteger(exponent) || exponent < 0) {
      throw new RangeError('Polynomial power must be a nonnegative integer');
    }

    let n = exponent,
      b: LaurentPolynomial = this,
      result = ONE;

    while (n !== 0) {
      if (n % 2 !== 0) {
        result = result.mul(b);
      }

      n = Math.floor(n / 2);

      if (n !== 0) {
        b = b.mul(b);
      }
    }

    return result;
  }

  /** Exact division in Z[q,q^-1]; reject a nonintegral coefficient or a nonzero remainder. */
  divExact(value: PolynomialInput): LaurentPolynomial {
    const b = LaurentPolynomial.of(value);

    if (b.isZero) {
      throw new RangeError('Polynomial division by zero');
    }

    if (this.isZero) {
      return ZERO;
    }

    const rest = [...this.coefficients],
      length = rest.length - b.coefficients.length + 1;

    if (length < 1) {
      throw new RangeError('Polynomial quotient is not exact');
    }

    const quotient = Array<bigint>(length).fill(0n),
      lead = b.coefficients.at(-1)!;

    for (let i = length - 1; i >= 0; i--) {
      const c = rest[i + b.coefficients.length - 1];

      if (c % lead !== 0n) {
        throw new RangeError('Polynomial quotient has a nonintegral coefficient');
      }

      quotient[i] = c / lead;

      for (let j = 0; j < b.coefficients.length; j++) {
        rest[i + j] -= quotient[i] * b.coefficients[j];
      }
    }

    if (rest.some((x) => x !== 0n)) {
      throw new RangeError('Polynomial quotient is not exact');
    }

    return new LaurentPolynomial(quotient, this.valuation - b.valuation);
  }

  /**
   * Substitute an integer for q and return an exact Rational, including negative powers.
   * @throws RangeError for an unsafe number or evaluation at zero with a negative valuation.
   */
  evaluate(value: number | bigint): Rational {
    const x = integer(value);
    let result = 0n;

    for (let i = this.coefficients.length - 1; i >= 0; i--) {
      result = result * x + this.coefficients[i];
    }

    if (this.valuation < 0) {
      return new Rational(result, x ** BigInt(-this.valuation));
    } else {
      return new Rational(result * x ** BigInt(this.valuation));
    }
  }

  /**
   * Compare exact normalized Laurent coefficients and exponents; scalars are constants.
   */
  equals(value: PolynomialInput): boolean {
    const b = LaurentPolynomial.of(value);

    return (
      this.valuation === b.valuation &&
      this.coefficients.length === b.coefficients.length &&
      this.coefficients.every((x, i) => x === b.coefficients[i])
    );
  }

  /**
   * Serialize ascending exact integer coefficient strings and the lowest exponent (valuation).
   */
  toJSON(): { coefficients: string[]; valuation: number } {
    return { coefficients: this.coefficients.map(String), valuation: this.valuation };
  }

  /**
   * Format nonzero terms in descending powers of q; this display is not a fixture schema.
   */
  toString(): string {
    if (this.isZero) {
      return '0';
    }

    const terms: string[] = [];

    for (let i = this.coefficients.length - 1; i >= 0; i--) {
      const c = this.coefficients[i],
        exponent = i + this.valuation;

      if (c === 0n) {
        continue;
      }

      let absolute = c;
      let separator = '';

      if (c < 0n) {
        absolute = -c;
        separator = '-';

        if (terms.length !== 0) {
          separator = ' - ';
        }
      } else if (terms.length !== 0) {
        separator = ' + ';
      }

      let monomial = '';

      if (exponent === 1) {
        monomial = 'q';
      } else if (exponent !== 0) {
        monomial = `q^${exponent}`;
      }

      let term = String(absolute) + monomial;

      if (absolute === 1n && monomial) {
        term = monomial;
      }

      terms.push(`${separator}${term}`);
    }

    return terms.join('');
  }
}

export const ZERO = new LaurentPolynomial([]);
export const ONE = new LaurentPolynomial([1n]);
/**
 * The exact field-size indeterminate q in Z[q,q^-1].
 */
export const q = new LaurentPolynomial([1n], 1);
