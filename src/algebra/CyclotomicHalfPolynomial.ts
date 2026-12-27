import { CyclotomicNumber, type CyclotomicNumberInput } from './CyclotomicNumber.js';
import { CyclotomicLaurentPolynomial } from './CyclotomicLaurentPolynomial.js';
import { SquareRootLaurentPolynomial } from './SquareRootLaurentPolynomial.js';
import { QuadraticNumber } from './QuadraticNumber.js';
import { LaurentPolynomial } from './LaurentPolynomial.js';
import { RationalLaurentPolynomial, type ValuePolynomial } from './RationalLaurentPolynomial.js';
import { Rational, integer, lcm } from './Rational.js';

/** One sparse [integer exponent of v=sqrt(q), rational power-basis coordinates] term. */
export type CanonicalCyclotomicTerm = readonly [
  vExponent: number,
  powerBasisCoordinates: readonly string[],
];
/** Existing exact table polynomials that can be embedded without approximation. */
export type CyclotomicHalfInput =
  | CyclotomicHalfPolynomial
  | ValuePolynomial
  | CyclotomicLaurentPolynomial
  | SquareRootLaurentPolynomial;

/** Exact a+b*sqrt(d), with cyclotomic a,b and the positive real square root of squarefree d. */
export class CyclotomicRadicalValue {
  /** Constant coordinate in its represented cyclotomic field. */
  readonly a: CyclotomicNumber;
  /** Coefficient of the positive square root of radicand. */
  readonly b: CyclotomicNumber;
  /** Positive squarefree radicand; rational representations use one. */
  readonly radicand: bigint;

  /**
   * Create a+b*sqrt(radicand) from exact cyclotomic or rational coordinates.
   * Extract integer square factors into b and absorb a perfect square into a.
   * Positive sqrt(2) or sqrt(3) also enters a when it is already in the represented cyclotomic field.
   * Number inputs must be safe integers; use Rational for fractional coordinates.
   * @throws RangeError for a nonpositive radicand or an unsafe number input.
   * @example new CyclotomicRadicalValue(0, 1, 12).b.toBigInt(); // 2n
   */
  constructor(
    a: CyclotomicNumberInput,
    b: CyclotomicNumberInput = 0,
    radicand: number | bigint = 1,
  ) {
    let constant = CyclotomicNumber.of(a),
      coefficient = CyclotomicNumber.of(b);
    // Integral powers of q need no squarefree decomposition of the field size.
    const root = new QuadraticNumber(0, Number(!coefficient.isZero), radicand);

    constant = constant.add(coefficient.mul(root.a));
    coefficient = coefficient.mul(root.b);

    // The two Ree parameters use ζ₈ + ζ₈⁻¹ and ζ₁₂ + ζ₁₂⁻¹.
    const conductor = 4 * Number(root.radicand);
    if (
      (root.radicand === 2n || root.radicand === 3n) &&
      (constant.order % conductor === 0 || coefficient.order % conductor === 0)
    ) {
      const positive = CyclotomicNumber.rootOfUnity(conductor).add(
        CyclotomicNumber.rootOfUnity(conductor, -1),
      );
      constant = constant.add(coefficient.mul(positive));
      coefficient = CyclotomicNumber.of(0);
    }

    this.a = constant;
    this.b = coefficient;

    if (coefficient.isZero) {
      this.radicand = 1n;
    } else {
      this.radicand = root.radicand;
    }

    Object.freeze(this);
  }

  /**
   * Recover an integer from a representation with b=0 and an integral rational a.
   * @throws RangeError if a radical coordinate or a nonintegral/nonrational a remains.
   */
  toBigInt(): bigint {
    if (!this.b.isZero) {
      throw new RangeError(
        'A radical coordinate remains; the value is not represented as an integer',
      );
    }

    return this.a.toBigInt();
  }

  /** Serialize both exact cyclotomic coordinates and the squarefree positive radicand. */
  toJSON(): {
    a: ReturnType<CyclotomicNumber['toJSON']>;
    b: ReturnType<CyclotomicNumber['toJSON']>;
    radicand: string;
  } {
    return { a: this.a.toJSON(), b: this.b.toJSON(), radicand: String(this.radicand) };
  }

  /** Display the exact represented expression a+b*sqrt(d), without a numerical approximation. */
  toString(): string {
    if (this.b.isZero) {
      return this.a.toString();
    }

    return `(${this.a}) + (${this.b})*sqrt(${this.radicand})`;
  }
}

/** Immutable Laurent polynomials in v=sqrt(q) with exact cyclotomic coefficients. */
export class CyclotomicHalfPolynomial {
  /** Dense coefficients of q^(valuation+i/2), equivalently consecutive powers of v=sqrt(q). */
  readonly coefficients: readonly CyclotomicNumber[];
  /** Lowest exponent of q, a multiple of 1/2; the zero polynomial uses zero. */
  readonly valuation: number;

  /**
   * Create sum(coefficients[i]*q^(valuation+i/2)) in ascending half-integral q powers.
   * Coordinates embed in their exact cyclotomic fields; outer zero terms are removed.
   * The zero polynomial has an empty coefficient array and valuation zero.
   * @throws RangeError for exponents outside the safe half-integer grid or unsafe number coefficients.
   * @example new CyclotomicHalfPolynomial([1, 2], -0.5).toCanonical(1); // [[-1,["1"]],[0,["2"]]]
   */
  constructor(coefficients: readonly CyclotomicNumberInput[], valuation: number = 0) {
    if (!Number.isSafeInteger(2 * valuation)) {
      throw new RangeError('Polynomial valuation must be a safe half-integer');
    }

    const a = coefficients.map(CyclotomicNumber.of);
    let first = 0,
      last = a.length;

    while (first < last && a[first].isZero) {
      first++;
    }

    while (last > first && a[last - 1].isZero) {
      last--;
    }

    this.coefficients = Object.freeze(a.slice(first, last));

    if (first === last) {
      this.valuation = 0;
    } else {
      this.valuation = valuation + first / 2;
    }

    if (
      !Number.isSafeInteger(2 * this.valuation) ||
      !Number.isSafeInteger(2 * this.valuation + this.coefficients.length)
    ) {
      throw new RangeError('Polynomial exponents exceed safe precision');
    }

    Object.freeze(this);
  }

  /** Embed rational, Q(zeta3), or rational half-power polynomials, retaining their exact q exponents. */
  static of(value: CyclotomicHalfInput): CyclotomicHalfPolynomial {
    if (value instanceof CyclotomicHalfPolynomial) {
      return value;
    }

    if (value instanceof SquareRootLaurentPolynomial) {
      return new CyclotomicHalfPolynomial(value.coefficients, value.valuation);
    }

    let coefficients: readonly CyclotomicNumber[];

    if (value instanceof CyclotomicLaurentPolynomial) {
      coefficients = value.coefficients.map((c) => new CyclotomicNumber(3, [c.a, c.b]));
    } else {
      coefficients = value.coefficients.map(CyclotomicNumber.of);
    }

    const expanded: CyclotomicNumber[] = [];

    for (const c of coefficients) {
      if (expanded.length !== 0) {
        expanded.push(CyclotomicNumber.of(0));
      }

      expanded.push(c);
    }

    return new CyclotomicHalfPolynomial(expanded, value.valuation);
  }

  /** Whether the normalized polynomial has no nonzero terms. */
  get isZero(): boolean {
    return this.coefficients.length === 0;
  }

  /**
   * Return the coefficient of q^exponent. Exponents off the half-integer grid
   * or outside the polynomial's support have coefficient zero.
   */
  coefficient(exponent: number): CyclotomicNumber {
    return this.coefficients[2 * (exponent - this.valuation)] ?? CyclotomicNumber.of(0);
  }

  /**
   * Multiply exactly by convolution in v=sqrt(q), adding Laurent valuations.
   * Coefficient fields embed in their common cyclotomic field; zero stays normalized.
   * @throws RangeError if the resulting exponents exceed safe half-integer precision.
   */
  mul(value: CyclotomicHalfInput): CyclotomicHalfPolynomial {
    const other = CyclotomicHalfPolynomial.of(value);

    if (this.isZero || other.isZero) {
      return new CyclotomicHalfPolynomial([]);
    }

    const coefficients = Array.from(
      { length: this.coefficients.length + other.coefficients.length - 1 },
      () => CyclotomicNumber.of(0),
    );

    for (const [i, a] of this.coefficients.entries()) {
      for (const [j, b] of other.coefficients.entries()) {
        coefficients[i + j] = coefficients[i + j].add(a.mul(b));
      }
    }

    return new CyclotomicHalfPolynomial(coefficients, this.valuation + other.valuation);
  }

  /** Add after aligning half-integral exponents and embedding coefficient fields. */
  add(other: CyclotomicHalfPolynomial): CyclotomicHalfPolynomial {
    if (this.isZero) {
      return other;
    }

    if (other.isZero) {
      return this;
    }

    const first = Math.min(this.valuation, other.valuation);
    const last = Math.max(
      2 * this.valuation + this.coefficients.length,
      2 * other.valuation + other.coefficients.length,
    );

    return new CyclotomicHalfPolynomial(
      Array.from({ length: last - 2 * first }, (_, i) =>
        this.coefficient(first + i / 2).add(other.coefficient(first + i / 2)),
      ),
      first,
    );
  }

  /** Multiply every coefficient by an exact cyclotomic scalar. */
  scale(value: CyclotomicNumberInput): CyclotomicHalfPolynomial {
    return new CyclotomicHalfPolynomial(
      this.coefficients.map((c) => c.mul(value)),
      this.valuation,
    );
  }

  /**
   * Multiply by q^exponent, retaining exact coefficients and half-integer q units.
   * @throws RangeError if exponent is off the half-integer grid or the shifted exponents are unsafe.
   */
  shift(exponent: number): CyclotomicHalfPolynomial {
    return new CyclotomicHalfPolynomial(this.coefficients, this.valuation + exponent);
  }

  /**
   * Recover a Laurent polynomial with rational coefficients and integral q exponents.
   * Integer coefficients retain LaurentPolynomial; denominators use RationalLaurentPolynomial.
   * @throws RangeError for a nonrational coefficient or a nonzero term with a nonintegral q exponent.
   */
  toRationalPolynomial(): ValuePolynomial {
    if (this.isZero) {
      return new LaurentPolynomial([]);
    }

    if (
      this.coefficients.some(
        (c, i) => !c.isZero && (!c.isRational || (2 * this.valuation + i) % 2 !== 0),
      )
    ) {
      throw new RangeError('These values require { exact: true }');
    }

    const coefficients = this.coefficients.filter((_, i) => i % 2 === 0).map((c) => c.toRational());
    const denominator = coefficients.reduce((d, c) => lcm(d, c.denominator), 1n);
    const numerator = new LaurentPolynomial(
      coefficients.map((c) => c.numerator * (denominator / c.denominator)),
      this.valuation,
    );

    if (denominator === 1n) {
      return numerator;
    }

    return new RationalLaurentPolynomial(numerator, denominator);
  }

  /**
   * Recover a rational-coefficient polynomial in v=sqrt(q), retaining its q valuation.
   * @throws RangeError if any coefficient is outside Q.
   */
  toSquareRootPolynomial(): SquareRootLaurentPolynomial {
    if (this.coefficients.some((c) => !c.isRational)) {
      throw new RangeError('Cyclotomic Green coefficients require { exact: true }');
    }

    return new SquareRootLaurentPolynomial(
      this.coefficients.map((c) => c.toRational()),
      this.valuation,
    );
  }

  /**
   * Evaluate at a positive integer q using the positive square root, including negative powers.
   * Return exact cyclotomic coordinates a+b*sqrt(d) with squarefree d. This scalar
   * operation accepts every positive integer; value-table specialize additionally checks fields.
   * @throws RangeError for a nonpositive q or an unsafe number input.
   * @example new CyclotomicHalfPolynomial([1], 0.5).evaluate(9).toBigInt(); // 3n
   */
  evaluate(value: number | bigint): CyclotomicRadicalValue {
    const q = integer(value);

    if (q <= 0n) {
      throw new RangeError('Half-power specialization requires a positive integer');
    }

    let a = CyclotomicNumber.of(0),
      b = CyclotomicNumber.of(0);

    for (let i = 0; i < this.coefficients.length; i++) {
      const exponent = 2 * this.valuation + i,
        power = Math.floor(exponent / 2);
      let scale: Rational;

      if (power < 0) {
        scale = new Rational(1n, q ** BigInt(-power));
      } else {
        scale = new Rational(q ** BigInt(power));
      }

      const term = this.coefficients[i].mul(scale);

      if (exponent % 2 === 0) {
        a = a.add(term);
      } else {
        b = b.add(term);
      }
    }

    return new CyclotomicRadicalValue(a, b, q);
  }

  /**
   * Return sparse terms sorted by integer exponent of v=sqrt(q), omitting zeros.
   * Each coefficient uses the same Phi_order power basis with reduced rational
   * strings and positive denominators. The zero polynomial returns an empty array.
   * @throws RangeError if a nonzero coefficient cannot embed into the requested order.
   */
  toCanonical(order: number): readonly CanonicalCyclotomicTerm[] {
    return this.coefficients.flatMap((c, i) => {
      if (c.isZero) {
        return [];
      }

      return [[2 * this.valuation + i, c.toCanonical(order)] as const];
    });
  }

  /**
   * Serialize dense cyclotomic coordinates in ascending powers of v=sqrt(q).
   * The serialized valuation is twice the public q valuation; exponentDenominator
   * is two. Coefficients retain their own represented cyclotomic orders.
   */
  toJSON(): {
    coefficients: readonly ReturnType<CyclotomicNumber['toJSON']>[];
    valuation: number;
    exponentDenominator: 2;
  } {
    return {
      coefficients: this.coefficients.map((c) => c.toJSON()),
      valuation: 2 * this.valuation,
      exponentDenominator: 2,
    };
  }
}
