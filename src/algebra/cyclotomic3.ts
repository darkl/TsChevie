import { Rational } from './rational.js';

export type Cyclotomic3Input = Cyclotomic3 | Rational | bigint | number;

/** Exact Q(zeta3), in the basis 1,zeta3 with zeta3^2 + zeta3 + 1 = 0. */
export class Cyclotomic3 {
  readonly a: Rational;
  readonly b: Rational;

  constructor(a: Rational | bigint | number = 0, b: Rational | bigint | number = 0) {
    this.a = Rational.of(a);
    this.b = Rational.of(b);
    Object.freeze(this);
  }
  static of(value: Cyclotomic3Input): Cyclotomic3 {
    return value instanceof Cyclotomic3 ? value : new Cyclotomic3(value);
  }
  get isZero(): boolean {
    return this.a.numerator === 0n && this.b.numerator === 0n;
  }
  get isRational(): boolean {
    return this.b.numerator === 0n;
  }
  add(value: Cyclotomic3Input): Cyclotomic3 {
    const x = Cyclotomic3.of(value);
    return new Cyclotomic3(this.a.add(x.a), this.b.add(x.b));
  }
  neg(): Cyclotomic3 {
    return new Cyclotomic3(this.a.neg(), this.b.neg());
  }
  sub(value: Cyclotomic3Input): Cyclotomic3 {
    return this.add(Cyclotomic3.of(value).neg());
  }
  mul(value: Cyclotomic3Input): Cyclotomic3 {
    const x = Cyclotomic3.of(value),
      bd = this.b.mul(x.b);
    return new Cyclotomic3(this.a.mul(x.a).sub(bd), this.a.mul(x.b).add(this.b.mul(x.a)).sub(bd));
  }
  conjugate(): Cyclotomic3 {
    return new Cyclotomic3(this.a.sub(this.b), this.b.neg());
  }
  norm(): Rational {
    return this.a.mul(this.a).sub(this.a.mul(this.b)).add(this.b.mul(this.b));
  }
  div(value: Cyclotomic3Input): Cyclotomic3 {
    const x = Cyclotomic3.of(value);
    if (x.isZero) throw new RangeError('Cyclotomic division by zero');
    const numerator = this.mul(x.conjugate()),
      denominator = x.norm();
    return new Cyclotomic3(numerator.a.div(denominator), numerator.b.div(denominator));
  }
  pow(exponent: number): Cyclotomic3 {
    if (!Number.isSafeInteger(exponent))
      throw new RangeError('Cyclotomic power must be a safe integer');
    let n = Math.abs(exponent),
      base: Cyclotomic3 = exponent < 0 ? ONE.div(this) : this,
      result = ONE;
    while (n) {
      if (n % 2) result = result.mul(base);
      n = Math.floor(n / 2);
      if (n) base = base.mul(base);
    }
    return result;
  }
  equals(value: Cyclotomic3Input): boolean {
    const x = Cyclotomic3.of(value);
    return this.a.equals(x.a) && this.b.equals(x.b);
  }
  toRational(): Rational {
    if (!this.isRational) throw new RangeError('Cyclotomic value is not rational');
    return this.a;
  }
  toBigInt(): bigint {
    return this.toRational().toBigInt();
  }
  toJSON(): { a: string; b: string } {
    return { a: this.a.toString(), b: this.b.toString() };
  }
  toString(): string {
    if (this.isRational) return this.a.toString();
    const negative = this.b.numerator < 0n,
      abs = negative ? this.b.neg() : this.b;
    const term = abs.equals(1) ? 'zeta3' : `${abs}*zeta3`;
    if (this.a.numerator === 0n) return `${negative ? '-' : ''}${term}`;
    return `${this.a} ${negative ? '-' : '+'} ${term}`;
  }
}
const ONE = new Cyclotomic3(1);
export const zeta3 = new Cyclotomic3(0, 1);
