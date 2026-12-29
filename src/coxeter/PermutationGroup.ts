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

function pointStabilizer(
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

/** Random access to a permutation group in lexicographic order of its images. */
export interface PermutationIndex {
  readonly size: bigint;
  at(index: bigint): Permutation;
  indexOf(p: Permutation): bigint;
}

/** Use the natural ordered point base. If the earlier images determine a
 * right coset H t, the next possible images are the t-images of the orbit
 * under H. Each choice has the same number of completions, by orbit-stabilizer. */
export function indexPermutationGroup(
  degree: number,
  input: readonly Permutation[],
  work: PermutationGroupWork,
): PermutationIndex {
  const levels: Stabilizer<number>['orbit'][] = [];
  let generators = input,
    size = 1n;
  for (let i = 0; i < degree && generators.length !== 0; i++) {
    const step = pointStabilizer(degree, i, generators, work);
    levels.push(step.orbit);
    size *= BigInt(step.orbit.size);
    generators = step.generators;
  }
  function locate(query: bigint | Permutation): { index: bigint; permutation: Permutation } {
    let width = size,
      index = 0n,
      t = permutationIdentity(degree);
    for (const [i, orbit] of levels.entries()) {
      width /= BigInt(orbit.size);
      const choices = [...orbit.keys()].sort((a, b) => t[a] - t[b]);
      let digit: number;
      if (typeof query === 'bigint') {
        digit = Number((query - index) / width);
      } else {
        digit = choices.findIndex((x) => t[x] === query[i]);
      }
      const u = orbit.get(choices[digit]);
      if (u === undefined) {
        throw new RangeError('The supplied permutation is outside the indexed group');
      }
      index += BigInt(digit) * width;
      t = composePermutation(u, t);
    }
    if (
      typeof query !== 'bigint' &&
      (query.length !== degree || t.some((x, i) => x !== query[i]))
    ) {
      throw new RangeError('The supplied permutation is outside the indexed group');
    }
    return { index, permutation: Object.freeze(t) };
  }
  return {
    size,
    at(index: bigint): Permutation {
      if (index < 0n || index >= size) {
        throw new RangeError('Permutation index out of range');
      }
      return locate(index).permutation;
    },
    indexOf(p: Permutation): bigint {
      return locate(p).index;
    },
  };
}
