import { LaurentPolynomial } from './LaurentPolynomial.js';
import { Rational, lcm, safeNumber } from './Rational.js';

/** An exact cyclotomic scalar or rational value to embed in its field. */
export type CyclotomicNumberInput = CyclotomicNumber | Rational | bigint | number;
const moduli = new Map<number, readonly bigint[]>();

// x^n-1=product_{d|n} Phi_d determines the monic integral modulus exactly.
function modulus(order: number): readonly bigint[] {
  const cached = moduli.get(order);

  if (cached) {
    return cached;
  }

  let p = new LaurentPolynomial([...Array<bigint>(order).fill(0n), 1n]).sub(1);

  for (let d = 1; d < order; d++) {
    if (order % d === 0) {
      p = p.divExact(new LaurentPolynomial(modulus(d)));
    }
  }

  moduli.set(order, p.coefficients);

  return p.coefficients;
}

function validateOrder(order: number): void {
  if (!Number.isSafeInteger(order) || order < 1) {
    throw new RangeError('Cyclotomic order must be a positive safe integer');
  }
}

// Dense Q[x] coefficients use ascending powers; an empty array denotes zero.
// Remove only high-degree zeros so constant terms keep their original indices.
function trimPolynomial(coefficients: readonly Rational[]): Rational[] {
  let length = coefficients.length;

  while (length > 0 && coefficients[length - 1].equals(0)) {
    length--;
  }

  return coefficients.slice(0, length);
}

// The Euclidean loop supplies a nonzero divisor with no high-degree padding.
function dividePolynomials(dividend: readonly Rational[], divisor: readonly Rational[]) {
  const remainder = [...dividend];
  const length = Math.max(0, dividend.length - divisor.length + 1);
  const quotient = Array<Rational>(length).fill(new Rational(0));
  const leading = divisor[divisor.length - 1];

  for (let i = length - 1; i >= 0; i--) {
    const coefficient = remainder[i + divisor.length - 1].div(leading);

    quotient[i] = coefficient;

    for (let j = 0; j < divisor.length; j++) {
      remainder[i + j] = remainder[i + j].sub(coefficient.mul(divisor[j]));
    }
  }

  return { quotient, remainder: trimPolynomial(remainder) };
}

/**
 * Exact Q(zeta_n), where zeta_n = exp(2*pi*i/n), in the power basis modulo Phi_n.
 * Arithmetic embeds operands into the least common multiple of their represented orders.
 * Rational results use order one; other results retain their represented order, which
 * need not be the smallest conductor of the field containing the value.
 */
export class CyclotomicNumber {
  readonly order: number;
  readonly coefficients: readonly Rational[];

  /**
   * Reduce sum(coefficients[i]*zeta_order^i) modulo Phi_order, in ascending powers.
   * Number coordinates must be safe integers; use Rational for fractions and bigint
   * for larger integers. Coordinates are immutable and padded to degree(Phi_order).
   * Rational results are stored as one coordinate of order one.
   * @throws RangeError for a nonpositive/unsafe order or an unsafe number coordinate.
   */
  constructor(order: number, coefficients: readonly (Rational | bigint | number)[]) {
    validateOrder(order);

    const f = modulus(order),
      degree = f.length - 1;
    const a = coefficients.map(Rational.of);

    while (a.length < degree) {
      a.push(new Rational(0));
    }

    for (let i = a.length - 1; i >= degree; i--) {
      for (let j = 0; j < degree; j++) {
        a[i - degree + j] = a[i - degree + j].sub(a[i].mul(f[j]));
      }
    }

    let values = a.slice(0, degree);

    if (values.slice(1).every((x) => x.equals(0))) {
      order = 1;
      values = values.slice(0, 1);
    }

    this.order = order;
    this.coefficients = Object.freeze(values);
    Object.freeze(this);
  }

  /**
   * Lift an exact rational scalar, retaining an existing immutable cyclotomic value.
   * Number inputs are safe integers; use Rational for fractional values.
   * @throws RangeError for an unsafe or nonintegral number input.
   */
  static of(value: CyclotomicNumberInput): CyclotomicNumber {
    if (value instanceof CyclotomicNumber) {
      return value;
    }

    return new CyclotomicNumber(1, [value]);
  }

  /**
   * Return exp(2*pi*i*exponent/order) exactly, reducing the exponent modulo order.
   * Negative safe integer exponents select inverse roots in the same complex embedding.
   * @throws RangeError for a nonpositive/unsafe order or a nonintegral/unsafe exponent.
   */
  static rootOfUnity(order: number, exponent: number = 1): CyclotomicNumber {
    validateOrder(order);

    if (!Number.isSafeInteger(exponent)) {
      throw new RangeError('Root-of-unity exponent must be a safe integer');
    }

    const k = ((exponent % order) + order) % order;
    const a = Array<bigint>(k + 1).fill(0n);

    a[k] = 1n;

    return new CyclotomicNumber(order, a);
  }

  /** Whether every coordinate vanishes. */
  get isZero(): boolean {
    return this.coefficients.every((x) => x.equals(0));
  }

  /** Whether exact reduction gives a rational scalar. */
  get isRational(): boolean {
    return this.order === 1;
  }

  private embed(order: number): readonly Rational[] {
    validateOrder(order);

    if (order % this.order !== 0) {
      throw new RangeError('Target order must be a multiple of the represented cyclotomic order');
    }

    const a = Array<Rational>(order).fill(new Rational(0));

    for (let i = 0; i < this.coefficients.length; i++) {
      a[i * (order / this.order)] = this.coefficients[i];
    }

    const reduced = new CyclotomicNumber(order, a);

    return Array.from(
      { length: modulus(order).length - 1 },
      (_, i) => reduced.coefficients[i] ?? new Rational(0),
    );
  }

  /** Add after embedding both operands into Q(zeta_lcm); all reduction is exact. */
  add(value: CyclotomicNumberInput): CyclotomicNumber {
    const other = CyclotomicNumber.of(value),
      order = safeNumber(lcm(BigInt(this.order), BigInt(other.order)));
    const a = this.embed(order),
      b = other.embed(order);

    return new CyclotomicNumber(
      order,
      a.map((x, i) => x.add(b[i])),
    );
  }

  /** Return the additive inverse in the same cyclotomic field. */
  neg(): CyclotomicNumber {
    return new CyclotomicNumber(
      this.order,
      this.coefficients.map((x) => x.neg()),
    );
  }

  /** Subtract after a common-field embedding. */
  sub(value: CyclotomicNumberInput): CyclotomicNumber {
    return this.add(CyclotomicNumber.of(value).neg());
  }

  /** Multiply by coefficient convolution and exact reduction modulo the common Phi_n. */
  mul(value: CyclotomicNumberInput): CyclotomicNumber {
    const other = CyclotomicNumber.of(value),
      order = safeNumber(lcm(BigInt(this.order), BigInt(other.order)));
    const a = this.embed(order),
      b = other.embed(order),
      c = Array<Rational>(a.length + b.length - 1).fill(new Rational(0));

    for (let i = 0; i < a.length; i++) {
      for (let j = 0; j < b.length; j++) {
        c[i + j] = c[i + j].add(a[i].mul(b[j]));
      }
    }

    return new CyclotomicNumber(order, c);
  }

  // Extended Euclid maintains remainder = bezout * this modulo Phi_order.
  // Reducing Bezout coefficients in the field keeps their degree below phi(order).
  // Phi_order is irreducible over Q, so the final gcd is a nonzero constant.
  private inverse(): CyclotomicNumber {
    if (this.isZero) {
      throw new RangeError('Cyclotomic division by zero');
    }

    let previousRemainder = modulus(this.order).map(Rational.of);
    let remainder = trimPolynomial(this.coefficients);
    let previousBezout = CyclotomicNumber.of(0);
    let bezout = CyclotomicNumber.of(1);

    while (remainder.length !== 0) {
      const division = dividePolynomials(previousRemainder, remainder);
      const nextBezout = previousBezout.sub(
        new CyclotomicNumber(this.order, division.quotient).mul(bezout),
      );

      previousRemainder = remainder;
      remainder = division.remainder;
      previousBezout = bezout;
      bezout = nextBezout;
    }

    const gcd = previousRemainder[0];

    return new CyclotomicNumber(
      previousBezout.order,
      previousBezout.coefficients.map((coefficient) => coefficient.div(gcd)),
    );
  }

  /**
   * Return this / value exactly, embedding mixed orders into Q(zeta_lcm).
   * The divisor is inverted by extended Euclid modulo its cyclotomic polynomial;
   * coefficients remain reduced Rational values throughout.
   * @throws RangeError if the divisor reduces to zero.
   * @example CyclotomicNumber.of(1).div(CyclotomicNumber.rootOfUnity(5).add(1)).toCanonical(5); // ["0", "-1", "0", "-1"]
   */
  div(value: CyclotomicNumberInput): CyclotomicNumber {
    return this.mul(CyclotomicNumber.of(value).inverse());
  }

  /**
   * Raise to any safe integer power by repeated squaring; negative powers use
   * the exact field inverse. Exponent zero returns one, including for zero.
   * @throws RangeError for an unsafe/nonintegral exponent or a negative power of zero.
   * @example CyclotomicNumber.rootOfUnity(4).pow(-1).toCanonical(4); // ["0", "-1"]
   */
  pow(exponent: number): CyclotomicNumber {
    if (!Number.isSafeInteger(exponent)) {
      throw new RangeError('Cyclotomic power must be a safe integer');
    }

    let n = Math.abs(exponent);
    let result = CyclotomicNumber.of(1);
    let base: CyclotomicNumber = this;

    if (exponent < 0) {
      base = this.inverse();
    }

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

  /** Complex conjugate, substituting zeta_n^-1 for zeta_n. */
  conjugate(): CyclotomicNumber {
    const a = Array<Rational>(this.order).fill(new Rational(0));

    for (let i = 0; i < this.coefficients.length; i++) {
      a[(this.order - i) % this.order] = this.coefficients[i];
    }

    return new CyclotomicNumber(this.order, a);
  }

  /** Compare after exact embedding into a common field, independently of the stored orders. */
  equals(value: CyclotomicNumberInput): boolean {
    return this.sub(value).isZero;
  }

  /** Recover a rational scalar; throw RangeError when nonrational coordinates remain. */
  toRational(): Rational {
    if (!this.isRational) {
      throw new RangeError('Cyclotomic value is not rational');
    }

    return this.coefficients[0];
  }

  /** Recover an integer exactly; reject nonrational or nonintegral values. */
  toBigInt(): bigint {
    return this.toRational().toBigInt();
  }

  /**
   * Return dense reduced rational strings in the declared Phi_order power basis.
   * Use the same order for both operands when comparing fixtures; equivalent
   * representations then have identical coordinates. Rational values embed in any order.
   * @throws RangeError unless order is a positive safe integer and a multiple of this.order.
   */
  toCanonical(order: number = this.order): readonly string[] {
    return this.embed(order).map(String);
  }

  /** Serialize the represented order and its reduced dense rational power-basis coordinates. */
  toJSON(): { order: number; coefficients: readonly string[] } {
    return { order: this.order, coefficients: this.coefficients.map(String) };
  }

  /** Display exact coordinates; use toCanonical for representation-independent fixture comparison. */
  toString(): string {
    if (this.isRational) {
      return this.coefficients[0].toString();
    }

    return `Cyclotomic(${this.order}; ${this.coefficients.join(', ')})`;
  }
}
