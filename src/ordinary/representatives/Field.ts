import { finiteField } from '../../algebra/FiniteField.js';
import { safeNumber, type Rational } from '../../algebra/Rational.js';

/** Coefficients are in ascending degree in the preceding field. An element
 * with digits a_i in base b represents the sum of a_i times z^i. */
export interface OrdinaryMatrixField {
  readonly characteristic: number;
  readonly order: number;
  readonly generator: number;
  readonly tower: readonly { readonly base: number; readonly polynomial: readonly number[] }[];
}

export interface Field {
  readonly data: OrdinaryMatrixField;
  readonly size: number;
  readonly generator: number;
  add(x: number, y: number): number;
  neg(x: number): number;
  mul(x: number, y: number): number;
  pow(x: number, n: number | bigint): number;
  inverse(x: number): number;
  at(t: Rational): number;
}

function primeDivisors(value: number) {
  const factors: number[] = [];
  for (let d = 2; d <= value / d; d++) {
    if (value % d !== 0) {
      continue;
    }
    factors.push(d);
    while (value % d === 0) {
      value /= d;
    }
  }
  if (value > 1) {
    factors.push(value);
  }
  return factors;
}

function arithmetic(
  data: OrdinaryMatrixField,
  add: Field['add'],
  neg: Field['neg'],
  mul: Field['mul'],
): Field {
  const { order: size, generator } = data;
  function pow(x: number, exponent: number | bigint) {
    let n = BigInt(exponent),
      a = 1;
    if (n < 0n) {
      x = inverse(x);
      n = -n;
    }
    while (n > 0n) {
      if (n % 2n === 1n) {
        a = mul(a, x);
      }
      n /= 2n;
      if (n > 0n) {
        x = mul(x, x);
      }
    }
    return a;
  }
  function inverse(x: number) {
    if (x === 0) {
      throw new RangeError('Cannot invert zero');
    }
    return pow(x, size - 2);
  }
  function at(t: Rational) {
    return pow(generator, t.mul(size - 1).toBigInt());
  }
  return { size, generator, data, add, neg, mul, pow, inverse, at };
}

function prime(p: number): Field {
  function add(x: number, y: number) {
    if (x >= p - y) {
      return x - (p - y);
    }
    return x + y;
  }
  function neg(x: number) {
    if (x === 0) {
      return 0;
    }
    return p - x;
  }
  function mul(x: number, y: number) {
    if (Number.isSafeInteger(x * y)) {
      return (x * y) % p;
    }
    return Number((BigInt(x) * BigInt(y)) % BigInt(p));
  }
  const factors = primeDivisors(p - 1);
  for (let g = 1; g < p; g++) {
    const f = arithmetic({ characteristic: p, order: p, generator: g, tower: [] }, add, neg, mul);
    if (factors.every((d) => f.pow(g, (p - 1) / d) !== 1)) {
      return f;
    }
  }
  throw new Error('Missing primitive field element');
}

export function digits(x: number, base: number, d: number): number[] {
  const coefficients: number[] = [];
  for (let i = 0; i < d; i++) {
    const r = x % base;
    coefficients.push(r);
    x = (x - r) / base;
  }
  return coefficients;
}

function quotient(b: Field, polynomial: number[], order: number): Field {
  const { size, add, mul, neg } = b;
  const d = polynomial.length - 1;
  function encode(a: number[]) {
    let result = 0;
    for (let i = d - 1; i >= 0; i--) {
      result = result * size + a[i];
    }
    return result;
  }
  function sum(x: number, y: number) {
    const a = digits(x, size, d),
      c = digits(y, size, d);
    return encode(a.map((v, i) => add(v, c[i])));
  }
  function negative(x: number) {
    return encode(digits(x, size, d).map(neg));
  }
  // A coefficient receives at most d convolution terms and d−1
  // reductions. Over a prime field accumulate those products exactly
  // before reducing instead of taking a residue at every scalar step.
  const direct = b.data.characteristic === size && Number.isSafeInteger(2 * d * (size - 1) ** 2);
  function primeProduct(a: number[], c: number[]) {
    const r = Array<number>(2 * d - 1).fill(0);
    for (let i = 0; i < d; i++) {
      for (let j = 0; j < d; j++) {
        r[i + j] += a[i] * c[j];
      }
    }
    for (let i = 2 * d - 2; i >= d; i--) {
      const v = r[i] % size;
      if (v !== 0) {
        for (let j = 0; j < d; j++) {
          r[i - d + j] += (size - v) * polynomial[j];
        }
      }
    }
    for (let i = 0; i < d; i++) {
      r[i] %= size;
    }
    return encode(r);
  }
  function product(x: number, y: number) {
    if (x === 0 || y === 0) {
      return 0;
    }
    if (x === 1) {
      return y;
    }
    if (y === 1) {
      return x;
    }
    const a = digits(x, size, d),
      c = digits(y, size, d);
    if (direct) {
      return primeProduct(a, c);
    }
    const r = Array<number>(2 * d - 1).fill(0);
    for (let i = 0; i < d; i++) {
      for (let j = 0; j < d; j++) {
        r[i + j] = add(r[i + j], mul(a[i], c[j]));
      }
    }
    for (let i = 2 * d - 2; i >= d; i--) {
      if (r[i] === 0) {
        continue;
      }
      const v = neg(r[i]);
      for (let j = 0; j < d; j++) {
        r[i - d + j] = add(r[i - d + j], mul(v, polynomial[j]));
      }
    }
    return encode(r);
  }
  const tower = [...b.data.tower, { base: size, polynomial }];
  return arithmetic(
    { order, generator: size, tower, characteristic: b.data.characteristic },
    sum,
    negative,
    product,
  );
}

function compatible(f: Field, sub: Field) {
  // The norm to each maximal intermediate field must have the prescribed
  // minimal polynomial over the entry field, up to Frobenius conjugation.
  const x = f.pow(f.generator, (f.size - 1) / (sub.size - 1));
  const polynomial = sub.data.tower[sub.data.tower.length - 1].polynomial;
  let value = 0;
  for (let i = polynomial.length - 1; i >= 0; i--) {
    value = f.add(f.mul(value, x), polynomial[i]);
  }
  return value === 0;
}

// Screen linear factors before the multiplicative order test. Bound
// the work independently of the size of the coefficient field.
function linearFactor(b: Field, c: number[]) {
  if (b.data.characteristic !== b.size || b.size > 19) {
    return c.reduce(b.add) === 0;
  }
  for (let x = 1; x < b.size; x++) {
    let y = 0;
    for (let j = c.length - 1; j >= 0; j--) {
      y = (y * x + c[j]) % b.size;
    }
    if (y === 0) {
      return true;
    }
  }
  return false;
}

// A single Coxeter torus can have many regular orbits. Keep a small
// bounded list of proven polynomials across requests, keyed by the
// complete coefficient frame and norm condition. Never share field
// objects, operation tables or public polynomial arrays.
const polynomials = new Map<string, readonly number[]>();

/** The first primitive monic polynomial with prescribed norm.
 * If z has order b^d−1 in the quotient, every nonzero element is a power
 * of z, proving irreducibility too. The constant term fixes its norm. */
function extension(b: Field, d: number, over?: (degree: number) => Field): Field {
  if (d === 1) {
    return b;
  }
  const order = safeNumber(BigInt(b.size) ** BigInt(d));
  const key = JSON.stringify([b.data, d, over !== undefined]);
  const known = polynomials.get(key);
  if (known !== undefined) {
    return quotient(b, known.slice(), order);
  }
  const factors = primeDivisors(order - 1);
  const intermediate: Field[] = [];
  if (over !== undefined) {
    for (const p of primeDivisors(d)) {
      if (p < d) {
        intermediate.push(over(d / p));
      }
    }
  }
  let constant = b.generator;
  if (d % 2 === 1) {
    constant = b.neg(constant);
  }
  for (let i = 0; i < order / b.size; i++) {
    const coefficients = [constant, ...digits(i, b.size, d - 1), 1];
    if (linearFactor(b, coefficients)) {
      continue;
    }
    const f = quotient(b, coefficients, order);
    const z = f.generator;
    if (
      f.pow(z, order - 1) === 1 &&
      factors.every((r) => f.pow(z, (order - 1) / r) !== 1) &&
      intermediate.every((sub) => compatible(f, sub))
    ) {
      if (polynomials.size === 32) {
        polynomials.delete(polynomials.keys().next().value!);
      }
      polynomials.set(key, coefficients.slice());
      return f;
    }
  }
  throw new Error('Missing primitive polynomial with prescribed norm');
}

/** Small nonprime entry fields occur repeatedly as coefficient
 * fields in the polynomial searches. Populate their arithmetic
 * tables on demand, once per construction. */
function smallField(b: Field): Field {
  if (b.size > 64 || b.size === b.data.characteristic) {
    return b;
  }
  function cached(op: Field['add']) {
    const data = new Int16Array(b.size * b.size).fill(-1);
    return (x: number, y: number) => {
      const i = b.size * x + y;
      if (data[i] === -1) {
        data[i] = op(x, y);
      }
      return data[i];
    };
  }
  const plus = cached(b.add),
    times = cached(b.mul);
  const negatives = Array.from({ length: b.size }, (_, i) => b.neg(i));
  return arithmetic(b.data, plus, (x) => negatives[x], times);
}

/** Keep the actual fields local to one construction. */
export function fields(q: number, unitary: boolean) {
  const { characteristic, exponent } = finiteField(q, 0);
  let base = extension(prime(characteristic), exponent);
  if (unitary) {
    base = extension(base, 2);
  }
  base = smallField(base);
  const cache = new Map<number, Field>([[1, base]]);
  function over(degree: number): Field {
    let value = cache.get(degree);
    if (value === undefined) {
      value = extension(base, degree, over);
      cache.set(degree, value);
    }
    return value;
  }
  return { base, over };
}

export type Fields = ReturnType<typeof fields>;

/** Primitive splitting field over a fixed entry field. Prescribe
 * the norm directly to the entry field. */
export function splittingField(b: Field, d: number): Field {
  return extension(b, d);
}
