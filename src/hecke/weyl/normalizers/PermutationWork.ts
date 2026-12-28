import type { Coxeter, Permutation } from '../../../coxeter/Coxeter.js';
import {
  composePermutation,
  inversePermutation,
  permutationOrder,
} from '../../../coxeter/WeylEnumeration.js';
import { resourceBound } from '../../characters/products/TableIndex.js';
import type { WeylNormalizerOptions } from './Types.js';

/** Root-domain work and orbit bounds, shared across independent ambient factors. */
export class NormalizerWork {
  readonly maximumObjects: bigint;
  readonly maximumOperations: bigint;
  operations = 0n;
  parabolicObjects = 0;
  subsystemObjects = 0;
  pointObjects = 0;
  constructor(options: WeylNormalizerOptions) {
    this.maximumObjects = resourceBound(options.maximumObjects, 10000n);
    this.maximumOperations = resourceBound(options.maximumOperations, 10000000n);
  }
  take(count: number): void {
    if (this.operations + BigInt(count) > this.maximumOperations) {
      throw new RangeError('Weyl normalizer exceeds maximumOperations');
    }
    this.operations += BigInt(count);
  }
  object(size: number, kind: 'parabolicObjects' | 'subsystemObjects' | 'pointObjects'): void {
    if (BigInt(size) > this.maximumObjects) {
      throw new RangeError('Weyl normalizer exceeds maximumObjects');
    }
    this[kind]++;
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
export function identityAction(W: Coxeter): number[] {
  return Array.from({ length: W.roots.length }, (_, i) => i);
}
export function isIdentity(p: Permutation): boolean {
  return p.every((r, i) => r === i);
}
/** Exact Schreier stabilizer chain on a faithful root base, not group enumeration.
 * Each stage fixes one more simple root; Schreier generators give the next
 * point stabilizer. The order is the product of the orbit sizes. */
export function generatedOrder(
  W: Coxeter,
  input: readonly Permutation[],
  work: NormalizerWork,
): bigint {
  let generators = [...input],
    order = 1n;
  for (const point of W.rank) {
    if (generators.length === 0) {
      return order;
    }
    if (generators.length === 1) {
      work.take(W.roots.length);
      return order * permutationOrder(generators[0]);
    }
    const orbit = new Map<number, Permutation>([[point, identityAction(W)]]);
    work.object(1, 'pointObjects');
    for (const [x, t] of orbit) {
      for (const g of generators) {
        const y = g[x];
        if (!orbit.has(y)) {
          work.object(orbit.size + 1, 'pointObjects');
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
        if (!isIdentity(h)) {
          next.set(h.join(','), h);
        }
      }
    }
    generators = [...next.values()];
  }
  if (generators.some((g) => !isIdentity(g))) {
    throw new Error('The ambient simple roots failed to be a faithful permutation base');
  }
  return order;
}
