import { LaurentPolynomial } from './LaurentPolynomial.js';
import { RationalLaurentPolynomial, type ValuePolynomial } from './RationalLaurentPolynomial.js';
import { Rational, integer, lcm } from './Rational.js';
import { QuadraticNumber } from './QuadraticNumber.js';

/** A rational polynomial in q, a half-power polynomial, or an exact integer constant. */
export type SquareRootPolynomialInput =
  | SquareRootLaurentPolynomial
  | ValuePolynomial
  | bigint
  | number;

/** Exact Q[q^(1/2),q^(-1/2)], stored as a rational Laurent polynomial in v=sqrt(q). */
export class SquareRootLaurentPolynomial {
  private readonly polynomial: RationalLaurentPolynomial;

  /**
   * Create sum(coefficients[i]*q^(valuation+i/2)). Valuation is a half-integer in q units.
   * Leading/trailing zero coefficients are removed; the zero polynomial has valuation zero.
   * @throws RangeError for a valuation outside safe half-integer precision or unsafe number coefficients.
   */
  constructor(coefficients: readonly (Rational | bigint | number)[], valuation: number = 0) {
    if (!Number.isSafeInteger(2 * valuation)) {
      throw new RangeError('Polynomial valuation must be a safe half-integer');
    }

    const values = coefficients.map(Rational.of);
    const denominator = values.reduce((d, c) => lcm(d, c.denominator), 1n);
    this.polynomial = new RationalLaurentPolynomial(
      new LaurentPolynomial(
        values.map((c) => c.numerator * (denominator / c.denominator)),
        2 * valuation,
      ),
      denominator,
    );
    Object.freeze(this);
  }

  /** Lift an exact polynomial in q, inserting zero half-power coefficients; retain existing half-power values. */
  static of(value: SquareRootPolynomialInput): SquareRootLaurentPolynomial {
    if (value instanceof SquareRootLaurentPolynomial) {
      return value;
    }

    let p: ValuePolynomial;

    if (typeof value === 'number' || typeof value === 'bigint') {
      p = LaurentPolynomial.of(value);
    } else {
      p = value;
    }

    const coefficients: (Rational | bigint)[] = [];

    for (const coefficient of p.coefficients) {
      if (coefficients.length !== 0) {
        coefficients.push(0n);
      }
      coefficients.push(coefficient);
    }

    return new SquareRootLaurentPolynomial(coefficients, p.valuation);
  }

  /** Lowest nonzero exponent in q units; zero for the zero polynomial. */
  get valuation(): number {
    return this.polynomial.valuation / 2;
  }

  /** Largest exponent in q units, or negative infinity for zero. */
  get degree(): number {
    return this.polynomial.degree / 2;
  }

  /** Exact coefficients at steps of one half, starting at valuation. */
  get coefficients(): readonly Rational[] {
    return this.polynomial.coefficients;
  }

  /** Whether all coefficients vanish. */
  get isZero(): boolean {
    return this.polynomial.isZero;
  }

  /** Whether every nonzero term has an integral q exponent. */
  get isRational(): boolean {
    return this.coefficients.every(
      (c, i) => c.equals(0) || (this.polynomial.valuation + i) % 2 === 0,
    );
  }

  /** Return the coefficient at a half-integral q exponent, or zero when that exponent is absent. */
  coefficient(exponent: number): Rational {
    return this.polynomial.coefficient(2 * exponent);
  }

  /** Multiply by q^exponent; exponent must be a safe half-integer. */
  shift(exponent: number): SquareRootLaurentPolynomial {
    return new SquareRootLaurentPolynomial(this.coefficients, this.valuation + exponent);
  }

  /**
   * Substitute a positive integer q, using the positive real sqrt(q) and exact rational coordinates.
   * Negative Laurent powers are retained exactly. No floating-point approximation is used.
   * @throws RangeError for a nonpositive or unsafe number input.
   */
  evaluate(value: number | bigint): QuadraticNumber {
    const q = integer(value);

    if (q <= 0n) {
      throw new RangeError('Half-power specialization requires a positive integer');
    }

    let a = Rational.of(0);
    let b = Rational.of(0);

    const coefficients = this.coefficients;

    for (let i = 0; i < coefficients.length; i++) {
      const exponent = this.polynomial.valuation + i;
      const power = Math.floor(exponent / 2);
      let term = coefficients[i];

      if (power < 0) {
        term = term.div(q ** BigInt(-power));
      } else {
        term = term.mul(q ** BigInt(power));
      }

      if (exponent % 2 === 0) {
        a = a.add(term);
      } else {
        b = b.add(term);
      }
    }

    return new QuadraticNumber(a, b, q);
  }

  /**
   * Recover a polynomial in integral powers of q, retaining LaurentPolynomial for integer coefficients.
   * @throws RangeError for genuine half-powers; request greenTable with squareRoots:true for those entries.
   */
  toRationalPolynomial(): ValuePolynomial {
    if (!this.isRational) {
      throw new RangeError('Half-integral Green values require { squareRoots: true }');
    }

    const numerator = new LaurentPolynomial(
      this.polynomial.numerator.coefficients.filter((_, i) => i % 2 === 0),
      this.valuation,
    );

    if (this.polynomial.denominator === 1n) {
      return numerator;
    }

    return new RationalLaurentPolynomial(numerator, this.polynomial.denominator);
  }

  /** Compare exact half-power coefficients after lifting integer-power polynomials or constants. */
  equals(value: SquareRootPolynomialInput): boolean {
    return this.polynomial.equals(SquareRootLaurentPolynomial.of(value).polynomial);
  }

  /**
   * Serialize coefficients in ascending v=sqrt(q) exponents. valuation is the integer v exponent;
   * exponentDenominator=2 records that q exponents equal (valuation+i)/2.
   */
  toJSON(): { coefficients: string[]; valuation: number; exponentDenominator: 2 } {
    return { ...this.polynomial.toJSON(), exponentDenominator: 2 };
  }

  /** Format in v=sqrt(q); toJSON preserves the exact exponent convention for interchange. */
  toString(): string {
    return this.polynomial.toString().replaceAll('q', 'v');
  }
}
