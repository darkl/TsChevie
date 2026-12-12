export type Phase = readonly [number, number];

function phase(numerator: number, denominator: number): Phase {
  let a = ((numerator % denominator) + denominator) % denominator;
  let b = denominator;
  let x = a;
  while (b !== 0) {
    [x, b] = [b, x % b];
  }
  a /= x;
  return [a, denominator / x];
}

export interface Orbit {
  readonly degree: number;
  readonly phases: readonly Phase[];
}
export interface ProjectiveUnitaryOracle {
  readonly counts: ReadonlyMap<string, bigint>;
  readonly centralizers: ReadonlyMap<string, bigint>;
}

export function unitaryPhaseKey(phases: readonly Phase[]): string {
  return phases
    .map(([a, b]) => a + '/' + b)
    .sort()
    .join(',');
}

export function shiftedUnitaryPhases(
  phases: readonly Phase[],
  scalar: number,
  order: number,
): readonly Phase[] {
  return phases.map(([a, b]) => phase(a * order + scalar * b, b * order));
}

/** Independent cyclic eigenvalue orbit enumeration under x -> x^(-q). */
export function unitaryEigenvalueOrbits(q: number, degree: number): readonly Orbit[] {
  const order = q ** degree - (-1) ** degree;
  const seen = new Set<number>();
  const result: Orbit[] = [];
  for (let seed = 0; seed < order; seed++) {
    if (seen.has(seed)) {
      continue;
    }
    const phases: Phase[] = [];
    let current = seed;
    do {
      seen.add(current);
      phases.push(phase(current, order));
      current = (((-q * current) % order) + order) % order;
    } while (current !== seed);
    if (phases.length === degree) {
      result.push({ degree, phases });
    }
  }
  return result;
}

export function projectiveUnitaryProfileKey(
  primary: readonly { readonly degree: number }[],
  scalarOrder: number,
): string {
  return (
    primary
      .map((p) => p.degree)
      .sort((a, b) => a - b)
      .join(',') +
    '/' +
    scalarOrder
  );
}

/**
 * Enumerate actual inverse-Frobenius spectra, then their common norm-one
 * scalar orbits. This uses no polynomial fixed-point or Burnside formulas.
 */
export function projectiveUnitaryCounts(n: number, q: number): ProjectiveUnitaryOracle {
  const pools = Array.from({ length: n }, (_, i) => unitaryEigenvalueOrbits(q, i + 1));
  const counts = new Map<string, bigint>();
  const centralizers = new Map<string, bigint>();
  const seen = new Set<string>();
  const selected: Orbit[] = [];
  const record = (): void => {
    const phases = selected.flatMap((orbit) => orbit.phases);
    const original = unitaryPhaseKey(phases);
    if (seen.has(original)) {
      return;
    }
    let stabilizer = 0;
    for (let scalar = 0; scalar < q + 1; scalar++) {
      const image = unitaryPhaseKey(shiftedUnitaryPhases(phases, scalar, q + 1));
      seen.add(image);
      if (image === original) {
        stabilizer++;
      }
    }
    const label = projectiveUnitaryProfileKey(selected, stabilizer);
    counts.set(label, (counts.get(label) ?? 0n) + 1n);
    let centralizer = BigInt(stabilizer);
    for (const orbit of selected) {
      centralizer *= BigInt(q) ** BigInt(orbit.degree) - BigInt((-1) ** orbit.degree);
    }
    centralizers.set(label, centralizer / BigInt(q + 1));
  };
  const visit = (degree: number, remaining: number): void => {
    if (remaining === 0) {
      record();
      return;
    }
    if (degree > n || degree > remaining) {
      return;
    }
    const pool = pools[degree - 1];
    const choose = (index: number, left: number): void => {
      visit(degree + 1, left);
      if (left < degree) {
        return;
      }
      for (let i = index; i < pool.length; i++) {
        selected.push(pool[i]);
        choose(i + 1, left - degree);
        selected.pop();
      }
    };
    choose(0, remaining);
  };
  visit(1, n);
  return { counts, centralizers };
}
