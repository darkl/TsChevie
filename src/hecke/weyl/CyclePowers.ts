import { gcd, lcm } from '../../algebra/Rational.js';
import type { Bipartition } from '../../unipotent/classical/characters/ClassicalSymbols.js';

/** Signed cycle order. A negative length-m cycle has order 2m. */
export function cycleOrder([positive, negative]: Bipartition): bigint {
  return [...positive.map(BigInt), ...negative.map((n) => 2n * BigInt(n))].reduce(lcm, 1n);
}

/** A length-m cycle breaks into gcd(m,k) cycles. The inherited sign
 * of a negative cycle is (-1)^(k/gcd(m,k)); this also covers k=0. */
export function signedCyclePower(pair: Bipartition, exponent: bigint): Bipartition {
  const result: [number[], number[]] = [[], []];
  for (const [sign, parts] of pair.entries()) {
    for (const part of parts) {
      const g = gcd(BigInt(part), exponent);
      let target = 0;
      if (sign === 1 && (exponent / g) % 2n !== 0n) {
        target = 1;
      }
      result[target].push(...Array<number>(Number(g)).fill(part / Number(g)));
    }
  }
  return Object.freeze([
    Object.freeze(result[0].sort((a, b) => b - a)),
    Object.freeze(result[1].sort((a, b) => b - a)),
  ]);
}
