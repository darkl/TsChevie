import type { Cyclotomic3 } from '../../src/algebra/Cyclotomic3.js';
import type { Rational } from '../../src/algebra/Rational.js';

/** Exact integer Laurent data, serialized as decimal strings or held as runtime bigints. */
export interface ExactIntegerPolynomialData<Coefficient extends string | bigint = string> {
  readonly valuation: number;
  readonly coefficients: readonly Coefficient[];
}

/** Reduce multiplicative character exponents at q=-1; coefficient fixtures remain unchanged. */
export function integerPolynomialAtMinusOne(value: ExactIntegerPolynomialData<bigint>): bigint {
  let result = 0n;
  for (const [i, coefficient] of value.coefficients.entries()) {
    if ((value.valuation + i) % 2 === 0) {
      result += coefficient;
    } else {
      result -= coefficient;
    }
  }
  return result;
}

/** Exact rational coordinate accepted by the Q(zeta3) oracle schema. */
export type RationalCoordinate = string | number | bigint | Rational;

export interface Cyclotomic3Coordinates {
  a: RationalCoordinate;
  b: RationalCoordinate;
}

export type CoefficientInput = RationalCoordinate | Cyclotomic3 | Cyclotomic3Coordinates;
export type CanonicalTerm = [number, string, string];
export type SparseTerm = readonly [number, RationalCoordinate, RationalCoordinate];
export interface PolynomialData {
  readonly valuation: number;
  readonly coefficients: readonly CoefficientInput[];
}
export interface PolynomialTerm {
  readonly exponent: number;
  readonly coefficient: CoefficientInput;
}
export type CanonicalPolynomialInput =
  | CoefficientInput
  | PolynomialData
  | readonly (SparseTerm | PolynomialTerm)[]
  | { toJSON(): PolynomialData | string | Cyclotomic3Coordinates };
type Fraction = readonly [bigint, bigint];

function fraction(value: RationalCoordinate): Fraction {
  if (!/^[+-]?\d+(?:\/{1,2}[+-]?\d+)?$/.test(String(value))) {
    throw new RangeError('Invalid exact rational fixture coordinate');
  }

  const [n, d = '1'] = String(value).replace('//', '/').split('/');
  let a = BigInt(n);
  let b = BigInt(d);

  if (b === 0n) {
    throw new RangeError('A fixture denominator must be nonzero');
  }

  if (b < 0n) {
    a = -a;
    b = -b;
  }

  let x = a;

  if (a < 0n) {
    x = -a;
  }

  let y = b;

  while (y !== 0n) {
    [x, y] = [y, x % y];
  }

  return [a / x, b / x];
}

function show([n, d]: Fraction): string {
  if (d === 1n) {
    return String(n);
  }

  return `${n}/${d}`;
}

function sum(a: Fraction, b: Fraction): Fraction {
  return fraction(`${a[0] * b[1] + b[0] * a[1]}/${a[1] * b[1]}`);
}

/** Normalize one exact coefficient in the ordered basis (1,zeta3). */
export function canonicalCoefficient(value: CoefficientInput): { a: string; b: string } {
  let x: RationalCoordinate | Cyclotomic3Coordinates = value;

  if (typeof value === 'object' && 'toJSON' in value) {
    x = value.toJSON();
  }

  if (typeof x === 'object' && 'a' in x && 'b' in x) {
    return { a: show(fraction(x.a)), b: show(fraction(x.b)) };
  }

  return { a: show(fraction(x)), b: '0' };
}

/** Sorted sparse terms; normalize fractions, combine exponents and omit zeros. */
export function canonicalPolynomial(value: CanonicalPolynomialInput): CanonicalTerm[] {
  let p: CanonicalPolynomialInput = value;

  if (typeof value === 'object' && 'toJSON' in value) {
    p = value.toJSON();
  }

  let terms: readonly (SparseTerm | PolynomialTerm)[];

  if (Array.isArray(p)) {
    terms = p;
  } else if (typeof p === 'object' && 'coefficients' in p) {
    terms = p.coefficients.map((coefficient, i) => ({ exponent: p.valuation + i, coefficient }));
  } else {
    // Array.isArray cannot narrow readonly arrays; the validated branches above
    // leave precisely a scalar here.
    const scalar = p as CoefficientInput;
    terms = [{ exponent: 0, coefficient: scalar }];
  }

  const byExponent = new Map<number, { a: string; b: string }>();

  for (const term of terms) {
    let exponent: number;
    let coefficient: CoefficientInput;

    if ('exponent' in term) {
      ({ exponent, coefficient } = term);
    } else {
      exponent = term[0];
      coefficient = { a: term[1], b: term[2] };
    }

    if (!Number.isSafeInteger(exponent)) {
      throw new RangeError('A Laurent exponent must be a safe integer');
    }

    const c = canonicalCoefficient(coefficient);
    const previous = byExponent.get(exponent) ?? { a: '0', b: '0' };
    byExponent.set(exponent, {
      a: show(sum(fraction(previous.a), fraction(c.a))),
      b: show(sum(fraction(previous.b), fraction(c.b))),
    });
  }

  return [...byExponent]
    .sort(([a], [b]) => a - b)
    .filter(([, c]) => c.a !== '0' || c.b !== '0')
    .map(([exponent, coefficient]) => [exponent, coefficient.a, coefficient.b]);
}
