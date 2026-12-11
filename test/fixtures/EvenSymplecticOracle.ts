// Original test-only computations from Fulman–Guralnick, Theorem 3.13(1),
// https://arxiv.org/pdf/0902.2238v1#page=17. No class-provider or Green imports.

/**
 * The coefficient of t^rank in the published class-number generating function
 * product (1-t^(4i))/((1-t^(4i-2))*(1-t^i)*(1-q*t^i)). The two polynomial
 * variables are kept separate; the returned array is in ascending powers of q.
 */
export function evenSymplecticClassPolynomial(rank: number): readonly bigint[] {
  if (!Number.isSafeInteger(rank) || rank < 0) {
    throw new RangeError('The coefficient requires nonnegative integral rank');
  }
  const coefficients = Array.from({ length: rank + 1 }, () => Array<bigint>(rank + 1).fill(0n));
  coefficients[0][0] = 1n;
  for (let i = 1; i <= rank; i++) {
    // Multiplication by a numerator factor uses descending t degree. Division
    // by a geometric-series factor uses ascending degree, allowing all powers.
    for (let n = rank; n >= 4 * i; n--) {
      for (let j = 0; j <= rank; j++) {
        coefficients[n][j] -= coefficients[n - 4 * i][j];
      }
    }
    for (const step of [4 * i - 2, i]) {
      for (let n = step; n <= rank; n++) {
        for (let j = 0; j <= rank; j++) {
          coefficients[n][j] += coefficients[n - step][j];
        }
      }
    }
    for (let n = i; n <= rank; n++) {
      for (let j = 1; j <= rank; j++) {
        coefficients[n][j] += coefficients[n - i][j - 1];
      }
    }
  }
  return Object.freeze(coefficients[rank]);
}

/** The same exact coefficient schema used by public cyclotomic half-polynomials. */
export function evenClassPolynomialTerms(
  rank: number,
): readonly (readonly [number, readonly string[]])[] {
  return evenSymplecticClassPolynomial(rank).flatMap((coefficient, exponent) => {
    if (coefficient === 0n) {
      return [];
    }
    return [[2 * exponent, [String(coefficient)]] as const];
  });
}

/** Evaluate the independent class-number polynomial at a prime-power size. */
export function evenSymplecticClassCount(rank: number, q: bigint): bigint {
  return evenSymplecticClassPolynomial(rank).reduceRight(
    (sum, coefficient) => sum * q + coefficient,
    0n,
  );
}

function* cyclePartitions(
  size: number,
  maximum: number = size,
): Generator<readonly number[], void, undefined> {
  if (size === 0) {
    yield [];
    return;
  }
  for (let part = Math.min(size, maximum); part >= 1; part--) {
    for (const rest of cyclePartitions(size - part, part)) {
      yield [part, ...rest];
    }
  }
}

/** Independent symmetric-group class counts for Sp2(2)=S3 and Sp4(2)=S6. */
export function symmetricClassCounts(degree: number): {
  readonly all: bigint;
  readonly unipotent: bigint;
} {
  let all = 0n;
  let unipotent = 0n;
  for (const cycles of cyclePartitions(degree)) {
    all++;
    if (cycles.every((length) => (length & (length - 1)) === 0)) {
      unipotent++;
    }
  }
  return { all, unipotent };
}

/**
 * In the even-weight F2^6/all-ones model for Sp4(2), nonzero vectors are duads
 * and isotropic planes are synthemes (perfect matchings). An incident pair is
 * a complete isotropic flag. Count fixed flags directly in this 45-point action.
 */
export function symmetricSixFixedFlags(cycles: readonly number[]): bigint {
  if (cycles.reduce((sum, length) => sum + length, 0) !== 6) {
    throw new RangeError('A cycle partition of six is required');
  }
  const permutation: number[] = [];
  for (const length of cycles) {
    const start = permutation.length;
    for (let i = 0; i < length; i++) {
      permutation.push(start + ((i + 1) % length));
    }
  }
  const duad = (a: number, b: number): number => (1 << a) | (1 << b);
  const image = (mask: number): number => {
    let result = 0;
    for (let i = 0; i < 6; i++) {
      if ((mask & (1 << i)) !== 0) {
        result |= 1 << permutation[i];
      }
    }
    return result;
  };
  function* matchings(points: readonly number[]): Generator<readonly number[], void, undefined> {
    if (points.length === 0) {
      yield [];
      return;
    }
    for (let j = 1; j < points.length; j++) {
      for (const rest of matchings(points.slice(1).filter((_, i) => i + 1 !== j))) {
        yield [duad(points[0], points[j]), ...rest];
      }
    }
  }
  let result = 0n;
  for (const matching of matchings([0, 1, 2, 3, 4, 5])) {
    if (matching.every((mask) => matching.includes(image(mask)))) {
      result += BigInt(matching.filter((mask) => image(mask) === mask).length);
    }
  }
  return result;
}
