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
  checkOrbit(size: number): void {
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
interface Stabilizer<Key> {
  readonly orbit: ReadonlyMap<Key, Permutation>;
  readonly generators: readonly Permutation[];
}

/** Exact right-action Schreier traversal. The image callback may use the
 * new transporter to evaluate a canonical object directly from the seed. */
export function schreierStabilizer<Key>(
  degree: number,
  start: Key,
  generators: readonly Permutation[],
  work: PermutationGroupWork,
  image: (x: Key, g: Permutation, path: Permutation) => Key,
  visit: (size: number) => void,
): Stabilizer<Key> {
  const identity = permutationIdentity(degree),
    orbit = new Map<Key, Permutation>([[start, identity]]),
    inverses = new Map<Key, Permutation>([[start, identity]]),
    next = new Map<string, Permutation>();
  visit(1);
  for (const [x, t] of orbit) {
    for (const g of generators) {
      const path = work.compose(t, g),
        y = image(x, g, path),
        inverse = inverses.get(y);
      if (inverse === undefined) {
        visit(orbit.size + 1);
        orbit.set(y, path);
        inverses.set(y, work.inverse(path));
        // The corresponding Schreier generator is the identity.
        continue;
      }
      const h = work.compose(path, inverse);
      if (!isIdentityPermutation(h)) {
        next.set(h.join(','), h);
      }
    }
  }
  return { orbit, generators: [...next.values()] };
}

/** The next subgroup on an ordered point base, with its representatives. */
export function pointStabilizer(
  degree: number,
  point: number,
  generators: readonly Permutation[],
  work: PermutationGroupWork,
): Stabilizer<number> {
  return schreierStabilizer(
    degree,
    point,
    generators,
    work,
    (x, g) => g[x],
    (size) => work.pointOrbit(size),
  );
}

/** Schreier stabilizers give an exact order without enumerating group elements.
 * Internal callers supply genuine permutations and a faithful point base. */
export function generatedPermutationOrder(
  degree: number,
  base: readonly number[],
  input: readonly Permutation[],
  work: PermutationGroupWork,
): bigint {
  let generators = input,
    order = 1n;
  for (const point of base) {
    if (generators.length === 0) {
      return order;
    }
    if (generators.length === 1) {
      work.take(degree);
      return order * permutationOrder(generators[0]);
    }
    const step = pointStabilizer(degree, point, generators, work);
    order *= BigInt(step.orbit.size);
    generators = step.generators;
  }
  if (generators.some((g) => !isIdentityPermutation(g))) {
    throw new Error('The supplied points failed to be a faithful permutation base');
  }
  return order;
}
