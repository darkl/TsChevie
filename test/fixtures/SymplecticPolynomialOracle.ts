// Original MIT reference calculation. Monic h gives x^n h(x+mu/x).
// Trial factorization and quotient-field quadratic tests are independent of
// the production signed-cycle matcher and never import it.
type Polynomial = readonly number[];

function mod(value: number, q: number): number {
  return ((value % q) + q) % q;
}

function trim(values: Polynomial): number[] {
  const result = [...values];
  while (result.length !== 0 && result[result.length - 1] === 0) {
    result.pop();
  }
  return result;
}

function remainder(left: Polynomial, right: Polynomial, q: number): number[] {
  const result = trim(left);
  const degree = right.length - 1;
  if (degree < 0) {
    throw new RangeError('Polynomial division by zero');
  }
  let inverse = 1;
  while (mod(inverse * right[degree], q) !== 1) {
    inverse++;
  }
  while (result.length >= right.length) {
    const offset = result.length - right.length;
    const factor = mod(result[result.length - 1] * inverse, q);
    for (let j = 0; j < right.length; j++) {
      result[j + offset] = mod(result[j + offset] - factor * right[j], q);
    }
    while (result.length !== 0 && result[result.length - 1] === 0) {
      result.pop();
    }
  }
  return result;
}

function gcd(left: Polynomial, right: Polynomial, q: number): Polynomial {
  let a = trim(left);
  let b = trim(right);
  while (b.length !== 0) {
    const next = remainder(a, b, q);
    a = b;
    b = next;
  }
  return a;
}

function quotient(left: Polynomial, monic: Polynomial, q: number): Polynomial {
  const result = Array<number>(left.length - monic.length + 1).fill(0);
  const rest = [...left];
  for (let i = result.length - 1; i >= 0; i--) {
    const value = rest[i + monic.length - 1];
    result[i] = value;
    for (let j = 0; j < monic.length; j++) {
      rest[i + j] = mod(rest[i + j] - value * monic[j], q);
    }
  }
  return trim(result);
}

function monic(index: number, degree: number, q: number): Polynomial {
  const result: number[] = [];
  for (let i = 0; i < degree; i++) {
    result.push(index % q);
    index = Math.floor(index / q);
  }
  return [...result, 1];
}

function factors(value: Polynomial, q: number): readonly Polynomial[] {
  let rest = value;
  const result: Polynomial[] = [];
  for (let degree = 1; 2 * degree <= rest.length - 1; degree++) {
    for (let index = 0; index < q ** degree; index++) {
      const candidate = monic(index, degree, q);
      if (remainder(rest, candidate, q).length === 0) {
        result.push(candidate);
        rest = quotient(rest, candidate, q);
      }
    }
  }
  if (rest.length > 1) {
    result.push(rest);
  }
  return result;
}

function multiply(left: Polynomial, right: Polynomial, field: Polynomial, q: number): Polynomial {
  const result = Array<number>(Math.max(0, left.length + right.length - 1)).fill(0);
  for (const [i, a] of left.entries()) {
    for (const [j, b] of right.entries()) {
      result[i + j] = mod(result[i + j] + a * b, q);
    }
  }
  return remainder(result, field, q);
}

function power(value: Polynomial, exponent: number, field: Polynomial, q: number): Polynomial {
  let result: Polynomial = [1];
  let base = value;
  while (exponent !== 0) {
    if (exponent % 2 !== 0) {
      result = multiply(result, base, field, q);
    }
    exponent = Math.floor(exponent / 2);
    base = multiply(base, base, field, q);
  }
  return result;
}

/** Test x^2-y*x+mu in F_q[y]/factor by Euler's criterion or the characteristic-two trace. */
function splits(factor: Polynomial, q: number, mu: number): boolean {
  const degree = factor.length - 1;
  const size = q ** degree;
  const y = remainder([0, 1], factor, q);
  if (q % 2 !== 0) {
    const square = [...multiply(y, y, factor, q)];
    square[0] = mod((square[0] ?? 0) - 4 * mu, q);
    const euler = power(trim(square), (size - 1) / 2, factor, q);
    if (euler.length !== 1 || (euler[0] !== 1 && euler[0] !== q - 1)) {
      throw new Error('A squarefree factor requires a nonzero quadratic discriminant');
    }
    return euler[0] === 1;
  }
  const inverse = power(y, size - 2, factor, q);
  let current = multiply([mu], multiply(inverse, inverse, factor, q), factor, q);
  const trace = Array<number>(degree).fill(0);
  for (let i = 0; i < degree; i++) {
    for (const [j, value] of current.entries()) {
      trace[j] = mod(trace[j] + value, q);
    }
    current = multiply(current, current, factor, q);
  }
  return trim(trace).length === 0;
}

/**
 * Count regular semisimple classes by signed type, independently of matching.
 * Keys are decreasing positive lengths | decreasing negative lengths. The
 * small-prime oracle enumerates squarefree h coprime to y^2-4mu. Its explicit
 * size bound limits a test calculation, not the production rank.
 */
export function polynomialSymplecticCounts(
  q: number,
  rank: number,
  mu: number,
): ReadonlyMap<string, number> {
  if (
    ![2, 3, 5, 7].includes(q) ||
    !Number.isSafeInteger(rank) ||
    rank < 1 ||
    q ** rank > 10000 ||
    !Number.isSafeInteger(mu) ||
    mod(mu, q) === 0
  ) {
    throw new RangeError(
      'The independent oracle requires a small prime field and nonzero multiplier',
    );
  }
  const counts = new Map<string, number>();
  for (let index = 0; index < q ** rank; index++) {
    const h = monic(index, rank, q);
    const derivative = h.slice(1).map((value, i) => mod((i + 1) * value, q));
    if (
      gcd(h, trim(derivative), q).length !== 1 ||
      gcd(h, [mod(-4 * mu, q), 0, 1], q).length !== 1
    ) {
      continue;
    }
    const positive: number[] = [];
    const negative: number[] = [];
    for (const factor of factors(h, q)) {
      if (splits(factor, q, mu)) {
        positive.push(factor.length - 1);
      } else {
        negative.push(factor.length - 1);
      }
    }
    const key =
      positive.sort((a, b) => b - a).join(',') + '|' + negative.sort((a, b) => b - a).join(',');
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return counts;
}

/** Count irreducible trace polynomials by splitting of x^2-y*x+mu, by direct trial division. */
export function polynomialSymplecticPrimaryCounts(
  q: number,
  degree: number,
  mu: number,
): { readonly positive: number; readonly negative: number } {
  if (![2, 3, 5, 7].includes(q) || degree < 1 || q ** degree > 10000 || mu % q === 0) {
    throw new RangeError('The primary oracle requires a small prime field');
  }
  let positive = 0;
  let negative = 0;
  for (let index = 0; index < q ** degree; index++) {
    const h = monic(index, degree, q);
    if (factors(h, q).length !== 1 || gcd(h, [mod(-4 * mu, q), 0, 1], q).length !== 1) {
      continue;
    }
    if (splits(h, q, mu)) {
      positive++;
    } else {
      negative++;
    }
  }
  return { positive, negative };
}

function* jordanPartitions(
  size: number,
  maximum: number = size,
): Generator<readonly number[], void, undefined> {
  if (size === 0) {
    yield [];
    return;
  }
  for (let part = Math.min(size, maximum); part >= 1; part--) {
    for (const rest of jordanPartitions(size - part, part)) {
      yield [part, ...rest];
    }
  }
}

/** Signed symplectic partitions and the fixed points of one nonsquare similitude. */
function signedPartitionCounts(rank: number) {
  let all = 0n;
  let fixed = 0n;
  for (const partition of jordanPartitions(2 * rank)) {
    const sizes = [...new Set(partition)];
    if (
      sizes.some((part) => part % 2 !== 0 && partition.filter((p) => p === part).length % 2 !== 0)
    ) {
      continue;
    }
    const even = sizes.filter((part) => part % 2 === 0);
    const signs = 2n ** BigInt(even.length);
    all += signs;
    if (even.every((part) => partition.filter((p) => p === part).length % 2 === 0)) {
      fixed += signs;
    }
  }
  return { all, fixed };
}

/**
 * Independent Taylor primary-invariant count at a small prime field. Each actual
 * trace polynomial receives an arbitrary partition. Signed self-dual partitions
 * contribute separately; Burnside averages one common similitude on both roots.
 * This oracle imports neither catalog enumeration nor Springer/Green metadata.
 */
export function polynomialSymplecticClassCount(
  q: number,
  rank: number,
  mu: number,
  similitude: boolean,
): bigint {
  const partitions = Array.from({ length: rank + 1 }, (_, n) =>
    BigInt([...jordanPartitions(n)].length),
  );
  let coefficients = Array<bigint>(rank + 1).fill(0n);
  coefficients[0] = 1n;
  for (let degree = 1; degree <= rank; degree++) {
    const pool = polynomialSymplecticPrimaryCounts(q, degree, mu);
    for (let copy = 0; copy < pool.positive + pool.negative; copy++) {
      const next = Array<bigint>(rank + 1).fill(0n);
      for (let i = 0; i <= rank; i++) {
        for (let j = 0; i + degree * j <= rank; j++) {
          next[i + degree * j] += coefficients[i] * partitions[j];
        }
      }
      coefficients = next;
    }
  }
  const unipotent = Array.from({ length: rank + 1 }, (_, n) => signedPartitionCounts(n));
  const square = Array.from({ length: q }, (_, x) => mod(x * x, q)).includes(mod(mu, q));
  let result = 0n;
  if (square) {
    for (let i = 0; i <= rank; i++) {
      for (let j = 0; i + j <= rank; j++) {
        let count = unipotent[i].all * unipotent[j].all;
        if (similitude) {
          count = (count + unipotent[i].fixed * unipotent[j].fixed) / 2n;
        }
        result += count * coefficients[rank - i - j];
      }
    }
  } else {
    if (!similitude) {
      throw new RangeError('Sp has multiplier one');
    }
    for (let i = 0; 2 * i <= rank; i++) {
      result += unipotent[i].all * coefficients[rank - 2 * i];
    }
  }
  return result;
}

/** One independent projective scalar orbit count, with its full rational centralizer order. */
export interface ProjectiveSymplecticPolynomialCount {
  readonly count: bigint;
  readonly centralizerOrder: bigint;
}

/**
 * Enumerate all regular h and all nonzero multipliers, then quotient by actual
 * base-field scalars: (mu,h(y)) -> (c²mu,c^n h(y/c)). Production counts never
 * enumerate these polynomials. This bounded prime-field oracle retains both
 * multiplier square classes and tests one common scalar across every primary.
 */
export function polynomialProjectiveSymplecticCounts(
  q: number,
  rank: number,
): ReadonlyMap<string, ProjectiveSymplecticPolynomialCount> {
  if (![2, 3, 5, 7].includes(q) || rank < 1 || q ** rank > 10000) {
    throw new RangeError('The independent projective oracle uses small prime fields');
  }
  const seen = new Set<string>();
  const result = new Map<string, ProjectiveSymplecticPolynomialCount>();
  for (let mu = 1; mu < q; mu++) {
    for (let index = 0; index < q ** rank; index++) {
      const h = monic(index, rank, q);
      const derivative = h.slice(1).map((value, i) => mod((i + 1) * value, q));
      if (
        gcd(h, trim(derivative), q).length !== 1 ||
        gcd(h, [mod(-4 * mu, q), 0, 1], q).length !== 1
      ) {
        continue;
      }
      const original = JSON.stringify([mu, h]);
      const orbit: string[] = [];
      let stabilizer = 0;
      for (let c = 1; c < q; c++) {
        const scaled = h.map((value, j) => mod(value * c ** (rank - j), q));
        const key = JSON.stringify([mod(mu * c * c, q), scaled]);
        orbit.push(key);
        if (key === original) {
          stabilizer++;
        }
      }
      const key = orbit.sort()[0];
      if (seen.has(key)) {
        continue;
      }
      seen.add(key);
      let branch = 'square';
      if (q !== 2 && mod(mu ** ((q - 1) / 2), q) !== 1) {
        branch = 'nonsquare';
      }
      const primary = factors(h, q)
        .map((factor) => {
          let sign = -1;
          if (splits(factor, q, mu)) {
            sign = 1;
          }
          return { degree: factor.length - 1, sign };
        })
        .sort((a, b) => {
          if (a.degree !== b.degree) {
            return a.degree - b.degree;
          }
          return b.sign - a.sign;
        });
      const profileKey =
        branch + '|' + primary.map((p) => p.degree + ':' + p.sign).join(',') + '|' + stabilizer;
      const connected = primary.reduce(
        (size, p) => size * (BigInt(q) ** BigInt(p.degree) - BigInt(p.sign)),
        1n,
      );
      const previous = result.get(profileKey);
      const centralizerOrder = connected * BigInt(stabilizer);
      if (previous !== undefined && previous.centralizerOrder !== centralizerOrder) {
        throw new Error('One scalar stratum must have a fixed centralizer order');
      }
      result.set(profileKey, { count: (previous?.count ?? 0n) + 1n, centralizerOrder });
    }
  }
  return result;
}
