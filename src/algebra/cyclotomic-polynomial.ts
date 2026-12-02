import { Cyclotomic3, type Cyclotomic3Input } from './cyclotomic3.js';
import { LaurentPolynomial } from './polynomial.js';
import { RationalLaurentPolynomial, type ValuePolynomial } from './rational-polynomial.js';

export type CyclotomicPolynomialInput =
  | CyclotomicLaurentPolynomial
  | ValuePolynomial
  | Cyclotomic3Input;

/** Immutable Laurent polynomials in q over Q(zeta3). */
export class CyclotomicLaurentPolynomial {
  readonly coefficients: readonly Cyclotomic3[];
  readonly valuation: number;

  constructor(coefficients: readonly Cyclotomic3Input[], valuation = 0) {
    if (!Number.isInteger(valuation))
      throw new RangeError('Polynomial valuation must be an integer');
    if (!Number.isSafeInteger(valuation))
      throw new RangeError('Polynomial valuation exceeds safe precision');
    const c = coefficients.map(Cyclotomic3.of);
    let first = 0,
      last = c.length;
    while (first < last && c[first].isZero) first++;
    while (last > first && c[last - 1].isZero) last--;
    this.coefficients = Object.freeze(c.slice(first, last));
    this.valuation = first === last ? 0 : valuation + first;
    if (
      !Number.isSafeInteger(this.valuation) ||
      (!this.isZero && !Number.isSafeInteger(this.degree))
    )
      throw new RangeError('Polynomial valuation exceeds safe precision');
    Object.freeze(this);
  }
  static of(value: CyclotomicPolynomialInput): CyclotomicLaurentPolynomial {
    if (value instanceof CyclotomicLaurentPolynomial) return value;
    if (value instanceof LaurentPolynomial || value instanceof RationalLaurentPolynomial)
      return new CyclotomicLaurentPolynomial(value.coefficients, value.valuation);
    return new CyclotomicLaurentPolynomial([value]);
  }
  get isZero(): boolean {
    return this.coefficients.length === 0;
  }
  get degree(): number {
    return this.isZero ? -Infinity : this.valuation + (this.coefficients.length - 1);
  }
  coefficient(exponent: number): Cyclotomic3 {
    return this.coefficients[exponent - this.valuation] ?? SCALAR_ZERO;
  }
  add(value: CyclotomicPolynomialInput): CyclotomicLaurentPolynomial {
    const b = CyclotomicLaurentPolynomial.of(value);
    if (this.isZero) return b;
    if (b.isZero) return this;
    const v = Math.min(this.valuation, b.valuation),
      d = Math.max(this.degree, b.degree);
    return new CyclotomicLaurentPolynomial(
      Array.from({ length: d - v + 1 }, (_, i) =>
        this.coefficient(v + i).add(b.coefficient(v + i)),
      ),
      v,
    );
  }
  neg(): CyclotomicLaurentPolynomial {
    return new CyclotomicLaurentPolynomial(
      this.coefficients.map((c) => c.neg()),
      this.valuation,
    );
  }
  sub(value: CyclotomicPolynomialInput): CyclotomicLaurentPolynomial {
    return this.add(CyclotomicLaurentPolynomial.of(value).neg());
  }
  mul(value: CyclotomicPolynomialInput): CyclotomicLaurentPolynomial {
    const b = CyclotomicLaurentPolynomial.of(value);
    if (this.isZero || b.isZero) return ZERO;
    const c = Array<Cyclotomic3>(this.coefficients.length + b.coefficients.length - 1).fill(
      SCALAR_ZERO,
    );
    for (let i = 0; i < this.coefficients.length; i++)
      for (let j = 0; j < b.coefficients.length; j++)
        c[i + j] = c[i + j].add(this.coefficients[i].mul(b.coefficients[j]));
    return new CyclotomicLaurentPolynomial(c, this.valuation + b.valuation);
  }
  shift(exponent: number): CyclotomicLaurentPolynomial {
    return new CyclotomicLaurentPolynomial(this.coefficients, this.valuation + exponent);
  }
  pow(exponent: number): CyclotomicLaurentPolynomial {
    if (!Number.isSafeInteger(exponent) || exponent < 0)
      throw new RangeError('Polynomial power must be a nonnegative integer');
    let n = exponent,
      base: CyclotomicLaurentPolynomial = this,
      result = ONE;
    while (n) {
      if (n % 2) result = result.mul(base);
      n = Math.floor(n / 2);
      if (n) base = base.mul(base);
    }
    return result;
  }
  /** Exact Laurent division over Q(zeta3); reject any nonzero remainder. */
  divExact(value: CyclotomicPolynomialInput): CyclotomicLaurentPolynomial {
    const b = CyclotomicLaurentPolynomial.of(value);
    if (b.isZero) throw new RangeError('Polynomial division by zero');
    if (this.isZero) return ZERO;
    const rest = [...this.coefficients],
      length = rest.length - b.coefficients.length + 1;
    if (length < 1) throw new RangeError('Polynomial quotient is not exact');
    const quotient = Array<Cyclotomic3>(length).fill(SCALAR_ZERO),
      lead = b.coefficients.at(-1)!;
    for (let i = length - 1; i >= 0; i--) {
      quotient[i] = rest[i + b.coefficients.length - 1].div(lead);
      for (let j = 0; j < b.coefficients.length; j++)
        rest[i + j] = rest[i + j].sub(quotient[i].mul(b.coefficients[j]));
    }
    if (rest.some((c) => !c.isZero)) throw new RangeError('Polynomial quotient is not exact');
    return new CyclotomicLaurentPolynomial(quotient, this.valuation - b.valuation);
  }
  conjugate(): CyclotomicLaurentPolynomial {
    return new CyclotomicLaurentPolynomial(
      this.coefficients.map((c) => c.conjugate()),
      this.valuation,
    );
  }
  evaluate(value: Cyclotomic3Input): Cyclotomic3 {
    const x = Cyclotomic3.of(value);
    let result = SCALAR_ZERO;
    for (let i = this.coefficients.length - 1; i >= 0; i--)
      result = result.mul(x).add(this.coefficients[i]);
    return result.mul(x.pow(this.valuation));
  }
  equals(value: CyclotomicPolynomialInput): boolean {
    const b = CyclotomicLaurentPolynomial.of(value);
    return (
      this.valuation === b.valuation &&
      this.coefficients.length === b.coefficients.length &&
      this.coefficients.every((c, i) => c.equals(b.coefficients[i]))
    );
  }
  toJSON(): { coefficients: { a: string; b: string }[]; valuation: number } {
    return { coefficients: this.coefficients.map((c) => c.toJSON()), valuation: this.valuation };
  }
  toString(): string {
    if (this.isZero) return '0';
    const terms: string[] = [];
    for (let i = this.coefficients.length - 1; i >= 0; i--) {
      const c = this.coefficients[i],
        e = i + this.valuation;
      if (c.isZero) continue;
      const monomial = e === 0 ? '' : e === 1 ? 'q' : `q^${e}`;
      if (c.isRational) {
        const negative = c.a.numerator < 0n,
          abs = negative ? c.a.neg() : c.a;
        const term = monomial ? (abs.equals(1) ? monomial : `${abs}*${monomial}`) : String(abs);
        terms.push(`${terms.length ? (negative ? ' - ' : ' + ') : negative ? '-' : ''}${term}`);
      } else {
        const term = monomial ? `(${c})*${monomial}` : terms.length ? `(${c})` : String(c);
        terms.push(`${terms.length ? ' + ' : ''}${term}`);
      }
    }
    return terms.join('');
  }
}
const SCALAR_ZERO = new Cyclotomic3(0);
const ZERO = new CyclotomicLaurentPolynomial([]);
const ONE = new CyclotomicLaurentPolynomial([1]);
