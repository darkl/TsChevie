// Visit actual q-power or inverse-q-power cycles independently of the catalog.
// Express each orbit determinant in the common cyclic group of order q−sign.
export function linearOrbitDeterminants(q: number, d: number, sign: 1 | -1): readonly number[] {
  const M = q ** d - sign ** d;
  const seen = new Set<number>();
  const result: number[] = [];
  for (let seed = 0; seed < M; seed++) {
    if (seen.has(seed)) {
      continue;
    }
    let current = seed;
    let period = 0;
    let sum = 0;
    do {
      seen.add(current);
      sum += current;
      current = (((sign * q * current) % M) + M) % M;
      period++;
    } while (current !== seed);
    if (period === d) {
      result.push(((sum % M) * (q - sign)) / M);
    }
  }
  return result;
}
