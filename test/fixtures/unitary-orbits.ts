// Visit actual cycles of x -> x^(-q) independently. Record each orbit
// determinant as a residue in the same norm-one group, including duplicates.
export function unitaryOrbitDeterminants(q: number, d: number): readonly number[] {
  const M = q ** d - (-1) ** d;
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
      current = (((-q * current) % M) + M) % M;
      period++;
    } while (current !== seed);
    if (period === d) {
      result.push(((sum % M) * (q + 1)) / M);
    }
  }
  return result;
}
