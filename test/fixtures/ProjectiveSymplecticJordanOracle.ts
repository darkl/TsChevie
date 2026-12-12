/**
 * Count O(diag(b)) directly over an odd prime field. For the four-dimensional
 * symplectic u_B = [[I,B],[0,I]], its centralizer is q^3 times this order:
 * the Levi equation is A B A^t = B and the upper symmetric block is free.
 * This verifier uses no TsChevie class, component or Green data.
 */
export function orthogonalPlaneOrder(prime: number, diagonal: readonly [number, number]): bigint {
  const residue = (value: number): number => ((value % prime) + prime) % prime;
  let count = 0n;
  for (let a = 0; a < prime; a++) {
    for (let b = 0; b < prime; b++) {
      for (let c = 0; c < prime; c++) {
        for (let d = 0; d < prime; d++) {
          if (residue(a * d - b * c) === 0) {
            continue;
          }
          if (
            residue(diagonal[0] * a * a + diagonal[1] * b * b - diagonal[0]) !== 0 ||
            residue(diagonal[0] * c * c + diagonal[1] * d * d - diagonal[1]) !== 0 ||
            residue(diagonal[0] * a * c + diagonal[1] * b * d) !== 0
          ) {
            continue;
          }
          count++;
        }
      }
    }
  }
  return count;
}

/** Enumerate two distinctly colored degree-one negative trace primaries over an odd prime. */
export function differentlyDecoratedTraceOrbits(
  prime: number,
  nonsquare: boolean,
): readonly [bigint, bigint] {
  const squares = new Set(Array.from({ length: prime - 1 }, (_, i) => (i + 1) ** 2 % prime));
  let multiplier = 1;
  if (nonsquare) {
    while (squares.has(multiplier)) {
      multiplier++;
    }
  }
  const traces = Array.from({ length: prime }, (_, y) => y).filter((y) => {
    const discriminant = (((y * y - 4 * multiplier) % prime) + prime) % prime;
    return discriminant !== 0 && !squares.has(discriminant);
  });
  const orbits = [new Set<string>(), new Set<string>()];
  for (const first of traces) {
    for (const second of traces) {
      if (first === second) {
        continue;
      }
      const original = [first, second].join(',');
      const negated = [(prime - first) % prime, (prime - second) % prime].join(',');
      let index = 0;
      if (original === negated) {
        index = 1;
      }
      orbits[index].add([original, negated].sort()[0]);
    }
  }
  return [BigInt(orbits[0].size), BigInt(orbits[1].size)];
}
