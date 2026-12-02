import { LaurentPolynomial, type PolynomialInput } from './polynomial.js';
import { Rational, gcd, integer } from './rational.js';

export type ValuePolynomial = LaurentPolynomial | RationalLaurentPolynomial;

/** An immutable Laurent polynomial with rational coefficients, stored over one denominator. */
export class RationalLaurentPolynomial {
  readonly numerator: LaurentPolynomial;
  readonly denominator: bigint;

  constructor(numerator: PolynomialInput, denominator: bigint | number = 1n) {
    let n = LaurentPolynomial.of(numerator),
      d = integer(denominator);
    if (d === 0n) throw new RangeError('A denominator must be nonzero');
    if (d < 0n) {
      n = n.neg();
      d = -d;
    }
    const factor = n.coefficients.reduce((g, x) => gcd(g, x), d);
    this.numerator = n.divExact(factor);
    this.denominator = d / factor;
    Object.freeze(this);
  }
  get valuation(): number {
    return this.numerator.valuation;
  }
  get degree(): number {
    return this.numerator.degree;
  }
  get isZero(): boolean {
    return this.numerator.isZero;
  }
  get coefficients(): readonly Rational[] {
    return Object.freeze(this.numerator.coefficients.map((x) => new Rational(x, this.denominator)));
  }
  coefficient(exponent: number): Rational {
    return new Rational(this.numerator.coefficient(exponent), this.denominator);
  }
  evaluate(value: number | bigint): Rational {
    return this.numerator.evaluate(value).div(this.denominator);
  }
  equals(value: ValuePolynomial | bigint | number): boolean {
    const other =
      value instanceof RationalLaurentPolynomial ? value : new RationalLaurentPolynomial(value);
    return this.numerator.mul(other.denominator).equals(other.numerator.mul(this.denominator));
  }
  toJSON(): { coefficients: string[]; valuation: number } {
    return { coefficients: this.coefficients.map(String), valuation: this.valuation };
  }
  toString(): string {
    return this.denominator === 1n
      ? this.numerator.toString()
      : `(${this.numerator})/${this.denominator}`;
  }
}
