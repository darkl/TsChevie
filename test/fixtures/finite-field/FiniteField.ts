// Independent arithmetic for explicit, small finite-field oracle generation.
import assert from 'node:assert/strict';

export interface FixtureField {
  readonly prime: number;
  readonly degree: number;
  readonly size: number;
  readonly modulus: readonly number[];
  readonly generator: number;
  add(a: number, b: number): number;
  neg(a: number): number;
  mul(a: number, b: number): number;
  pow(a: number, exponent: number): number;
  inverse(a: number): number;
}

export function digits(value: number, base: number, width: number): number[] {
  const result: number[] = [];
  for (let i = 0; i < width; i++) {
    result.push(value % base);
    value = Math.floor(value / base);
  }
  return result;
}

function primeFactors(n: number): number[] {
  const result: number[] = [];
  for (let p = 2; p <= n; p++) {
    if (n % p === 0) {
      result.push(p);
      while (n % p === 0) {
        n /= p;
      }
    }
  }
  return result;
}

function arithmetic(prime: number, modulus: readonly number[], generator: number): FixtureField {
  const degree = modulus.length - 1;
  const size = prime ** degree;
  const encode = (coefficients: readonly number[]): number =>
    coefficients.reduce((sum, a, i) => sum + a * prime ** i, 0);
  const add = (a: number, b: number): number => {
    const right = digits(b, prime, degree);
    return encode(digits(a, prime, degree).map((x, i) => (x + right[i]) % prime));
  };
  const neg = (a: number): number =>
    encode(digits(a, prime, degree).map((x) => (prime - x) % prime));
  const mul = (a: number, b: number): number => {
    if (prime === 2) {
      // These explicit fixtures use extensions of degree at most twelve.
      assert(degree <= 20);
      const reduction = encode(modulus);
      let result = 0;
      while (b !== 0) {
        if (b % 2 !== 0) {
          result ^= a;
        }
        b >>= 1;
        a <<= 1;
        if (a >= size) {
          a ^= reduction;
        }
      }
      return result;
    }

    const left = digits(a, prime, degree);
    const right = digits(b, prime, degree);
    const product = Array<number>(2 * degree - 1).fill(0);
    for (let i = 0; i < degree; i++) {
      for (let j = 0; j < degree; j++) {
        product[i + j] = (product[i + j] + left[i] * right[j]) % prime;
      }
    }
    for (let i = product.length - 1; i >= degree; i--) {
      const coefficient = product[i];
      for (let j = 0; j < degree; j++) {
        product[i - degree + j] =
          (product[i - degree + j] + prime * prime - coefficient * modulus[j]) % prime;
      }
    }
    return encode(product.slice(0, degree));
  };
  const pow = (a: number, exponent: number): number => {
    assert(Number.isSafeInteger(exponent) && exponent >= 0);
    let result = 1;
    while (exponent !== 0) {
      if (exponent % 2 !== 0) {
        result = mul(result, a);
      }
      a = mul(a, a);
      exponent = Math.floor(exponent / 2);
    }
    return result;
  };
  return {
    prime,
    degree,
    size,
    modulus,
    generator,
    add,
    neg,
    mul,
    pow,
    inverse(a: number): number {
      assert(a !== 0);
      const result = pow(a, size - 2);
      assert.equal(mul(a, result), 1);
      return result;
    },
  };
}

const fields = new Map<string, FixtureField>();

/** Find and record a primitive polynomial, checking the complete multiplicative order. */
export function primitiveField(prime: number, degree: number): FixtureField {
  const key = `${prime}:${degree}`;
  const cached = fields.get(key);
  if (cached !== undefined) {
    return cached;
  }
  const size = prime ** degree;
  const factors = primeFactors(size - 1);
  for (let code = 0; code < size; code++) {
    let modulus = [...digits(code, prime, degree), 1];
    let generator = prime;
    if (degree === 1) {
      modulus = [0, 1];
      generator = code;
    } else if (code % prime === 0) {
      continue;
    }
    if (generator === 0) {
      continue;
    }
    const field = arithmetic(prime, modulus, generator);
    if (
      field.pow(generator, size - 1) === 1 &&
      factors.every((p) => field.pow(generator, (size - 1) / p) !== 1)
    ) {
      fields.set(key, field);
      return field;
    }
  }
  throw new Error('No primitive finite-field polynomial found');
}

export function polynomialValue(
  coefficients: readonly number[],
  x: number,
  field: FixtureField,
): number {
  let value = 0;
  for (let i = coefficients.length - 1; i >= 0; i--) {
    value = field.add(field.mul(value, x), coefficients[i]);
  }
  return value;
}

/** Embed the recorded polynomial basis into a compatible splitting field. */
export function fieldEmbedding(source: FixtureField, target: FixtureField): (a: number) => number {
  assert.equal(source.prime, target.prime);
  assert.equal(target.degree % source.degree, 0);
  if (source.degree === 1) {
    return (a: number): number => a;
  }
  let root = -1;
  for (let x = 0; x < target.size; x++) {
    if (polynomialValue(source.modulus, x, target) === 0) {
      root = x;
      break;
    }
  }
  assert(root >= 0);
  return (a: number): number =>
    digits(a, source.prime, source.degree).reduce(
      (sum, coefficient, i) => target.add(sum, target.mul(coefficient, target.pow(root, i))),
      0,
    );
}

/** Exact monic division; undefined means that a nonzero remainder remains. */
export function polynomialQuotient(
  input: readonly number[],
  divisor: readonly number[],
  field: FixtureField,
): number[] | undefined {
  assert.equal(divisor.at(-1), 1);
  const rest = [...input];
  const quotient = Array<number>(Math.max(0, input.length - divisor.length + 1)).fill(0);
  for (let i = input.length - divisor.length; i >= 0; i--) {
    const coefficient = rest[i + divisor.length - 1];
    quotient[i] = coefficient;
    for (let j = 0; j < divisor.length; j++) {
      rest[i + j] = field.add(rest[i + j], field.neg(field.mul(coefficient, divisor[j])));
    }
  }
  if (rest.some((x) => x !== 0)) {
    return undefined;
  }
  return quotient;
}

export function monicPolynomials(field: FixtureField, degree: number): number[][] {
  return Array.from({ length: field.size ** degree }, (_, code) => [
    ...digits(code, field.size, degree),
    1,
  ]);
}
