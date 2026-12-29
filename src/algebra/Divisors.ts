/** Positive divisors in ascending order, optionally truncated at a power bound. */
export function divisors(n: number, maximum: number = n): number[] {
  const result: number[] = [];
  for (let d = 1; d <= n && d <= maximum; d++) {
    if (n % d === 0) {
      result.push(d);
    }
  }
  return result;
}

/** Merge the prime powers of a bounded positive period into those of the lcm. */
export function includePeriod(period: bigint, moduli: Map<bigint, bigint>): void {
  for (let p = 2n; p <= period; p++) {
    if (period % p !== 0n) {
      continue;
    }
    let power = 1n;
    while (period % p === 0n) {
      period /= p;
      power *= p;
    }
    if (power > (moduli.get(p) ?? 1n)) {
      moduli.set(p, power);
    }
  }
}
