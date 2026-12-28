import type { Permutation } from './Coxeter.js';
import { composePermutation, inversePermutation, permutationOrder } from './WeylEnumeration.js';

/** Explicit allowances for internal finite permutation computations. */
export interface PermutationGroupLimits {
  readonly maximumObjects: bigint;
  readonly maximumOperations: bigint;
}
/** Charge full root-domain operations and bound individual point orbits.
 * Counting does not include integer bit complexity or higher-level word descent. */
export class PermutationGroupWork {
  readonly maximumObjects: bigint;
  readonly maximumOperations: bigint;
  readonly #label: string;
  operations = 0n;
  pointObjects = 0;
  constructor(limits: PermutationGroupLimits, label: string) {
    if (limits.maximumObjects < 0n || limits.maximumOperations < 0n) {
      throw new RangeError('Permutation group allowances must be nonnegative');
    }
    this.maximumObjects = limits.maximumObjects;
    this.maximumOperations = limits.maximumOperations;
    this.#label = label;
  }
  take(count: number): void {
    if (this.operations + BigInt(count) > this.maximumOperations) {
      throw new RangeError(this.#label + ' exceeds maximumOperations');
    }
    this.operations += BigInt(count);
  }
  protected checkOrbit(size: number): void {
    if (BigInt(size) > this.maximumObjects) {
      throw new RangeError(this.#label + ' exceeds maximumObjects');
    }
  }
  pointOrbit(size: number): void {
    this.checkOrbit(size);
    this.pointObjects++;
  }
  compose(left: Permutation, right: Permutation): number[] {
    this.take(left.length);
    return composePermutation(left, right);
  }
  inverse(p: Permutation): number[] {
    this.take(p.length);
    return inversePermutation(p);
  }
}
export function permutationIdentity(degree: number): number[] {
  return Array.from({ length: degree }, (_, i) => i);
}
export function isIdentityPermutation(p: Permutation): boolean {
  return p.every((r, i) => r === i);
}
/** Schreier stabilizers give an exact order without enumerating group elements.
 * Internal callers supply genuine permutations and a faithful point base. */
export function generatedPermutationOrder(
  degree: number,
  base: readonly number[],
  input: readonly Permutation[],
  work: PermutationGroupWork,
): bigint {
  let generators = [...input],
    order = 1n;
  for (const point of base) {
    if (generators.length === 0) {
      return order;
    }
    if (generators.length === 1) {
      work.take(degree);
      return order * permutationOrder(generators[0]);
    }
    const orbit = new Map<number, Permutation>([[point, permutationIdentity(degree)]]);
    work.pointOrbit(1);
    for (const [x, t] of orbit) {
      for (const g of generators) {
        const y = g[x];
        if (!orbit.has(y)) {
          work.pointOrbit(orbit.size + 1);
          orbit.set(y, work.compose(t, g));
        }
      }
    }
    order *= BigInt(orbit.size);
    const inverses = new Map([...orbit].map(([x, t]) => [x, work.inverse(t)])),
      next = new Map<string, Permutation>();
    for (const [x, t] of orbit) {
      for (const g of generators) {
        const inverse = inverses.get(g[x]);
        if (inverse === undefined) {
          throw new Error('A Schreier edge left its point orbit');
        }
        const h = work.compose(work.compose(t, g), inverse);
        if (!isIdentityPermutation(h)) {
          next.set(h.join(','), h);
        }
      }
    }
    generators = [...next.values()];
  }
  if (generators.some((g) => !isIdentityPermutation(g))) {
    throw new Error('The supplied points failed to be a faithful permutation base');
  }
  return order;
}
