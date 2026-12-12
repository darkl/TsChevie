/** Finite polynomial arithmetic for independent projective-class counts over F2, F3, F4, F5 and F7. */
export interface SmallField {
  readonly order: number;
  add(a: number, b: number): number;
  multiply(a: number, b: number): number;
  negate(a: number): number;
}

export function smallField(q: number): SmallField {
  if (q === 4) {
    return {
      order: q,
      add: (a: number, b: number): number => a ^ b,
      negate: (a: number): number => a,
      multiply(a: number, b: number): number {
        let product = 0;
        for (let i = 0; i < 2; i++) {
          if ((b & 1) !== 0) {
            product ^= a;
          }
          b >>= 1;
          a <<= 1;
          if ((a & 4) !== 0) {
            a ^= 7;
          }
        }
        return product;
      },
    };
  }
  if (![2, 3, 5, 7].includes(q)) {
    throw new RangeError('Unsupported independent small field');
  }
  return {
    order: q,
    add: (a: number, b: number): number => (a + b) % q,
    negate: (a: number): number => (q - a) % q,
    multiply: (a: number, b: number): number => (a * b) % q,
  };
}

export function monic(code: number, degree: number, q: number): number[] {
  const result: number[] = [];
  for (let i = 0; i < degree; i++) {
    result.push(code % q);
    code = Math.floor(code / q);
  }
  result.push(1);
  return result;
}

export function divide(
  f: readonly number[],
  g: readonly number[],
  field: SmallField,
): number[] | undefined {
  if (f.length < g.length) {
    return undefined;
  }
  const remainder = [...f];
  const quotient = Array<number>(f.length - g.length + 1).fill(0);
  for (let j = quotient.length - 1; j >= 0; j--) {
    const lead = remainder[j + g.length - 1];
    quotient[j] = lead;
    for (let i = 0; i < g.length; i++) {
      remainder[i + j] = field.add(remainder[i + j], field.negate(field.multiply(lead, g[i])));
    }
  }
  if (remainder.some((c) => c !== 0)) {
    return undefined;
  }
  return quotient;
}

function squarefreeDegrees(polynomial: readonly number[], field: SmallField): number[] | undefined {
  let f = [...polynomial];
  const degrees: number[] = [];
  for (let degree = 1; 2 * degree < f.length; degree++) {
    for (let code = 1; code < field.order ** degree && 2 * degree < f.length; code++) {
      if (code % field.order === 0) {
        continue;
      }
      const g = monic(code, degree, field.order);
      const quotient = divide(f, g, field);
      if (quotient !== undefined) {
        if (divide(quotient, g, field) !== undefined) {
          return undefined;
        }
        f = quotient;
        degrees.push(degree);
      }
    }
  }
  if (f.length > 1) {
    degrees.push(f.length - 1);
  }
  return degrees;
}

export function scalarImage(
  f: readonly number[],
  scalar: number,
  field: SmallField,
): readonly number[] {
  let power = 1;
  const result = Array<number>(f.length).fill(0);
  for (let i = f.length - 1; i >= 0; i--) {
    result[i] = field.multiply(f[i], power);
    power = field.multiply(power, scalar);
  }
  return result;
}

/**
 * Enumerate squarefree monic polynomials and identify only base-field scalar orbits.
 * Trial division and explicit field multiplication are independent of the symbolic cycle counts.
 */
export function projectivePolynomialCounts(n: number, q: number): ReadonlyMap<string, bigint> {
  const field = smallField(q);
  const seen = new Set<string>();
  const counts = new Map<string, bigint>();
  for (let code = 1; code < q ** n; code++) {
    if (code % q === 0) {
      continue;
    }
    const f = monic(code, n, q);
    const key = f.join(',');
    if (seen.has(key)) {
      continue;
    }
    const degrees = squarefreeDegrees(f, field);
    if (degrees === undefined) {
      continue;
    }
    let stabilizer = 0;
    for (let scalar = 1; scalar < q; scalar++) {
      const image = scalarImage(f, scalar, field).join(',');
      seen.add(image);
      if (image === key) {
        stabilizer++;
      }
    }
    const label = degrees.join(',') + '/' + stabilizer;
    counts.set(label, (counts.get(label) ?? 0n) + 1n);
  }
  return counts;
}
