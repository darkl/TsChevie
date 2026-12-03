import { Cyclotomic3, type Cyclotomic3Input } from './Cyclotomic3.js';
import { LaurentPolynomial } from './LaurentPolynomial.js';
import { RationalLaurentPolynomial, type ValuePolynomial } from './RationalLaurentPolynomial.js';

/**
 * A cyclotomic/rational Laurent polynomial or exact scalar, lifted to Q(zeta3)[q,q^-1].
 */
export type CyclotomicPolynomialInput =
  | CyclotomicLaurentPolynomial
  | ValuePolynomial
  | Cyclotomic3Input;

/** Immutable Laurent polynomials in q over Q(zeta3). */
export class CyclotomicLaurentPolynomial {
  readonly coefficients: readonly Cyclotomic3[];
  readonly valuation: number;

  /**
   * Create sum(coefficients[i] * q^(valuation+i)) over Q(zeta3).
   * Rational/integer coefficients are lifted exactly; outer zeros are trimmed.
   * The zero polynomial has coefficients [] and valuation 0.
   * @throws RangeError for nonintegral valuations, unsafe normalized exponents or invalid scalar inputs.
   */
  constructor(coefficients: readonly Cyclotomic3Input[], valuation: number = 0) {
    if (!Number.isInteger(valuation)) {
      throw new RangeError('Polynomial valuation must be an integer');
    }

    if (!Number.isSafeInteger(valuation)) {
      throw new RangeError('Polynomial valuation exceeds safe precision');
    }

    const c = coefficients.map(Cyclotomic3.of);
    let first = 0,
      last = c.length;

    while (first < last && c[first].isZero) {
      first++;
    }

    while (last > first && c[last - 1].isZero) {
      last--;
    }

    this.coefficients = Object.freeze(c.slice(first, last));

    if (first === last) {
      this.valuation = 0;
    } else {
      this.valuation = valuation + first;
    }

    if (
      !Number.isSafeInteger(this.valuation) ||
      (!this.isZero && !Number.isSafeInteger(this.degree))
    ) {
      throw new RangeError('Polynomial valuation exceeds safe precision');
    }

    Object.freeze(this);
  }

  /**
   * Lift a rational Laurent polynomial or scalar into Q(zeta3)[q,q^-1] without approximation.
   */
  static of(value: CyclotomicPolynomialInput): CyclotomicLaurentPolynomial {
    if (value instanceof CyclotomicLaurentPolynomial) {
      return value;
    }

    if (value instanceof LaurentPolynomial || value instanceof RationalLaurentPolynomial) {
      return new CyclotomicLaurentPolynomial(value.coefficients, value.valuation);
    }

    return new CyclotomicLaurentPolynomial([value]);
  }

  /**
   * Whether the normalized coefficient array is empty.
   */
  get isZero(): boolean {
    return this.coefficients.length === 0;
  }

  /**
   * Largest exponent of a nonzero term; negative infinity for the zero polynomial.
   */
  get degree(): number {
    if (this.isZero) {
      return -Infinity;
    } else {
      return this.valuation + (this.coefficients.length - 1);
    }
  }

  /**
   * Return the exact Q(zeta3) coefficient at an exponent, or zero outside the range.
   */
  coefficient(exponent: number): Cyclotomic3 {
    return this.coefficients[exponent - this.valuation] ?? SCALAR_ZERO;
  }

  /**
   * Return the exact sum after aligning Laurent exponents and lifting the operand.
   */
  add(value: CyclotomicPolynomialInput): CyclotomicLaurentPolynomial {
    const b = CyclotomicLaurentPolynomial.of(value);

    if (this.isZero) {
      return b;
    }

    if (b.isZero) {
      return this;
    }

    const v = Math.min(this.valuation, b.valuation),
      d = Math.max(this.degree, b.degree);

    return new CyclotomicLaurentPolynomial(
      Array.from({ length: d - v + 1 }, (_, i) =>
        this.coefficient(v + i).add(b.coefficient(v + i)),
      ),
      v,
    );
  }

  /**
   * Return the coefficientwise additive inverse over Q(zeta3).
   */
  neg(): CyclotomicLaurentPolynomial {
    return new CyclotomicLaurentPolynomial(
      this.coefficients.map((c) => c.neg()),
      this.valuation,
    );
  }

  /**
   * Return this - value after exact scalar or polynomial lifting.
   */
  sub(value: CyclotomicPolynomialInput): CyclotomicLaurentPolynomial {
    return this.add(CyclotomicLaurentPolynomial.of(value).neg());
  }

  /**
   * Multiply by exact coefficient convolution and add the Laurent valuations.
   */
  mul(value: CyclotomicPolynomialInput): CyclotomicLaurentPolynomial {
    const b = CyclotomicLaurentPolynomial.of(value);

    if (this.isZero || b.isZero) {
      return ZERO;
    }

    const c = Array<Cyclotomic3>(this.coefficients.length + b.coefficients.length - 1).fill(
      SCALAR_ZERO,
    );

    for (let i = 0; i < this.coefficients.length; i++) {
      for (let j = 0; j < b.coefficients.length; j++) {
        c[i + j] = c[i + j].add(this.coefficients[i].mul(b.coefficients[j]));
      }
    }

    return new CyclotomicLaurentPolynomial(c, this.valuation + b.valuation);
  }

  /**
   * Multiply by q^exponent; negative shifts are allowed.
   * @throws RangeError when the resulting exponents are not safe integers.
   */
  shift(exponent: number): CyclotomicLaurentPolynomial {
    return new CyclotomicLaurentPolynomial(this.coefficients, this.valuation + exponent);
  }

  /**
   * Raise to a nonnegative safe integer power; zero returns the constant one.
   * @throws RangeError for a negative, fractional or unsafe exponent.
   */
  pow(exponent: number): CyclotomicLaurentPolynomial {
    if (!Number.isSafeInteger(exponent) || exponent < 0) {
      throw new RangeError('Polynomial power must be a nonnegative integer');
    }

    let n = exponent,
      base: CyclotomicLaurentPolynomial = this,
      result = ONE;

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

  /** Exact Laurent division over Q(zeta3); reject any nonzero remainder. */
  divExact(value: CyclotomicPolynomialInput): CyclotomicLaurentPolynomial {
    const b = CyclotomicLaurentPolynomial.of(value);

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

    const quotient = Array<Cyclotomic3>(length).fill(SCALAR_ZERO),
      lead = b.coefficients.at(-1)!;

    for (let i = length - 1; i >= 0; i--) {
      quotient[i] = rest[i + b.coefficients.length - 1].div(lead);

      for (let j = 0; j < b.coefficients.length; j++) {
        rest[i + j] = rest[i + j].sub(quotient[i].mul(b.coefficients[j]));
      }
    }

    if (rest.some((c) => !c.isZero)) {
      throw new RangeError('Polynomial quotient is not exact');
    }

    return new CyclotomicLaurentPolynomial(quotient, this.valuation - b.valuation);
  }

  /**
   * Conjugate each Q(zeta3) coefficient while keeping q fixed.
   */
  conjugate(): CyclotomicLaurentPolynomial {
    return new CyclotomicLaurentPolynomial(
      this.coefficients.map((c) => c.conjugate()),
      this.valuation,
    );
  }

  /**
   * Substitute an exact Q(zeta3) scalar for q, returning a Cyclotomic3 value.
   * @throws RangeError at zero when the Laurent valuation is negative.
   */
  evaluate(value: Cyclotomic3Input): Cyclotomic3 {
    const x = Cyclotomic3.of(value);
    let result = SCALAR_ZERO;

    for (let i = this.coefficients.length - 1; i >= 0; i--) {
      result = result.mul(x).add(this.coefficients[i]);
    }

    return result.mul(x.pow(this.valuation));
  }

  /**
   * Compare normalized exponents and exact basis coordinates after lifting the operand.
   */
  equals(value: CyclotomicPolynomialInput): boolean {
    const b = CyclotomicLaurentPolynomial.of(value);

    return (
      this.valuation === b.valuation &&
      this.coefficients.length === b.coefficients.length &&
      this.coefficients.every((c, i) => c.equals(b.coefficients[i]))
    );
  }

  /**
   * Serialize ascending {a,b} rational-coordinate coefficients and the Laurent valuation.
   */
  toJSON(): { coefficients: { a: string; b: string }[]; valuation: number } {
    return { coefficients: this.coefficients.map((c) => c.toJSON()), valuation: this.valuation };
  }

  /**
   * Format descending powers of q with exact zeta3 coordinates for display.
   */
  toString(): string {
    if (this.isZero) {
      return '0';
    }

    const terms: string[] = [];

    for (let i = this.coefficients.length - 1; i >= 0; i--) {
      const c = this.coefficients[i],
        e = i + this.valuation;

      if (c.isZero) {
        continue;
      }

      let monomial = '';

      if (e === 1) {
        monomial = 'q';
      } else if (e !== 0) {
        monomial = `q^${e}`;
      }

      if (c.isRational) {
        let absolute = c.a;
        let separator = '';

        if (c.a.numerator < 0n) {
          absolute = c.a.neg();
          separator = '-';

          if (terms.length !== 0) {
            separator = ' - ';
          }
        } else if (terms.length !== 0) {
          separator = ' + ';
        }

        let term = String(absolute);

        if (monomial) {
          if (absolute.equals(1)) {
            term = monomial;
          } else {
            term = `${absolute}*${monomial}`;
          }
        }

        terms.push(`${separator}${term}`);
      } else {
        let term: string;

        if (monomial) {
          term = `(${c})*${monomial}`;
        } else if (terms.length !== 0) {
          term = `(${c})`;
        } else {
          term = String(c);
        }

        if (terms.length !== 0) {
          terms.push(` + ${term}`);
        } else {
          terms.push(term);
        }
      }
    }

    return terms.join('');
  }
}

const SCALAR_ZERO = new Cyclotomic3(0);
const ZERO = new CyclotomicLaurentPolynomial([]);
const ONE = new CyclotomicLaurentPolynomial([1]);
