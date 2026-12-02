import { LaurentPolynomial, type PolynomialInput } from './LaurentPolynomial.js';
import { Rational, gcd, integer } from './Rational.js';

/**
 * Exact rational-domain table entry: integer or rational Laurent polynomial in q.
 */
export type ValuePolynomial = LaurentPolynomial | RationalLaurentPolynomial;

/** An immutable Laurent polynomial with rational coefficients, stored over one denominator. */
export class RationalLaurentPolynomial {
  readonly numerator: LaurentPolynomial;
  readonly denominator: bigint;

  /**
   * Create numerator/denominator in Q[q,q^-1], reducing the common integer factor.
   * The denominator is positive; scalar numerators are constant polynomials.
   * @throws RangeError for a zero denominator or an unsafe integer argument.
   */
  constructor(numerator: PolynomialInput, denominator: bigint | number = 1n) {
    let n = LaurentPolynomial.of(numerator),
      d = integer(denominator);

    if (d === 0n) {
      throw new RangeError('A denominator must be nonzero');
    }

    if (d < 0n) {
      n = n.neg();
      d = -d;
    }

    const factor = n.coefficients.reduce((g, x) => gcd(g, x), d);
    this.numerator = n.divExact(factor);
    this.denominator = d / factor;
    Object.freeze(this);
  }

  /**
   * Lowest stored exponent; zero for the zero polynomial.
   */
  get valuation(): number {
    return this.numerator.valuation;
  }

  /**
   * Largest exponent with nonzero coefficient; negative infinity for zero.
   */
  get degree(): number {
    return this.numerator.degree;
  }

  /**
   * Whether the normalized numerator is zero.
   */
  get isZero(): boolean {
    return this.numerator.isZero;
  }

  /**
   * Exact rational coefficients in ascending order, starting at valuation.
   */
  get coefficients(): readonly Rational[] {
    return Object.freeze(this.numerator.coefficients.map((x) => new Rational(x, this.denominator)));
  }

  /**
   * Return the exact coefficient of q^exponent, or the rational zero outside the range.
   */
  coefficient(exponent: number): Rational {
    return new Rational(this.numerator.coefficient(exponent), this.denominator);
  }

  /**
   * Substitute an integer field size and return an exact Rational.
   * @throws RangeError at zero with a negative valuation, or for an unsafe number.
   */
  evaluate(value: number | bigint): Rational {
    return this.numerator.evaluate(value).div(this.denominator);
  }

  /**
   * Compare rational Laurent polynomials by exact cross multiplication; scalars are constants.
   */
  equals(value: ValuePolynomial | bigint | number): boolean {
    let other: RationalLaurentPolynomial;

    if (value instanceof RationalLaurentPolynomial) {
      other = value;
    } else {
      other = new RationalLaurentPolynomial(value);
    }

    return this.numerator.mul(other.denominator).equals(other.numerator.mul(this.denominator));
  }

  /**
   * Serialize reduced rational coefficient strings in ascending order, with the valuation.
   */
  toJSON(): { coefficients: string[]; valuation: number } {
    return { coefficients: this.coefficients.map(String), valuation: this.valuation };
  }

  /**
   * Format the integer numerator and its common denominator; use toJSON for exact storage.
   */
  toString(): string {
    if (this.denominator === 1n) {
      return this.numerator.toString();
    } else {
      return `(${this.numerator})/${this.denominator}`;
    }
  }
}
