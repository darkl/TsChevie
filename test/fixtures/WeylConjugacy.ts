import assert from 'node:assert/strict';
import type { Coxeter, Word } from '../../src/coxeter/Coxeter.js';

export type RootPermutation = readonly number[];
export const permutationKey = (p: RootPermutation): string => p.join(',');
export const composeRootPermutations = (a: RootPermutation, b: RootPermutation): RootPermutation =>
  a.map((i) => b[i]);

/** Independent root-permutation powers used by bounded group checks. */
export function permutationPower(p: RootPermutation, k: number): RootPermutation {
  let result: RootPermutation = p.map((_, i) => i),
    base = p;
  while (k > 0) {
    if (k % 2 === 1) {
      result = composeRootPermutations(result, base);
    }
    base = composeRootPermutations(base, base);
    k = Math.floor(k / 2);
  }
  return result;
}

/** Enumerate actual conjugacy orbits only in deliberately small reference groups.
 * This oracle uses no cycle signature or ordinary character values. */
export function rootConjugacyClasses(
  W: Coxeter,
  representatives: Iterable<{
    readonly index: bigint;
    readonly word: Word;
    readonly classSize: bigint;
  }>,
): ReadonlyMap<string, bigint> {
  assert(W.orderBigInt <= 1152n, 'Independent conjugacy checks are bounded to order 1152');
  const classes = new Map<string, bigint>();
  for (const c of representatives) {
    const representative = W.wordtoperm(c.word),
      queue: RootPermutation[] = [representative];
    const orbit = new Set([permutationKey(representative)]);
    for (let i = 0; i < queue.length; i++) {
      for (const s of W.permgens) {
        const conjugate = composeRootPermutations(composeRootPermutations(s, queue[i]), s),
          key = permutationKey(conjugate);
        if (!orbit.has(key)) {
          orbit.add(key);
          queue.push(conjugate);
        }
      }
    }
    assert.equal(BigInt(orbit.size), c.classSize);
    for (const key of orbit) {
      assert(!classes.has(key), 'Distinct native classes have intersecting conjugacy orbits');
      classes.set(key, c.index);
    }
  }
  assert.equal(BigInt(classes.size), W.orderBigInt);
  return classes;
}
