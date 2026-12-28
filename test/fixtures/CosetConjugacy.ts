import assert from 'node:assert/strict';
import type { WeylCosetTable } from '../../src/hecke/weyl/index.js';
import { composeRootPermutations, permutationKey, type RootPermutation } from './WeylConjugacy.js';

/** Actual small W-conjugacy orbits on a fixed coset, independent of cycle
 * signatures, signed partitions and the runtime class recognizer. */
export function cosetConjugacyClasses(table: WeylCosetTable): ReadonlyMap<string, bigint> {
  const W = table.characters.ordinary.group,
    phi = table.characters.coset.phi;
  assert(W.orderBigInt <= 1152n, 'Independent coset checks are bounded to order 1152');
  const result = new Map<string, bigint>();
  for (const c of table.columns()) {
    const representative = composeRootPermutations(W.wordtoperm(c.word), phi);
    const queue: RootPermutation[] = [representative],
      seen = new Set([permutationKey(representative)]);
    for (let i = 0; i < queue.length; i++) {
      for (const s of W.permgens) {
        const conjugate = composeRootPermutations(composeRootPermutations(s, queue[i]), s),
          key = permutationKey(conjugate);
        if (!seen.has(key)) {
          seen.add(key);
          queue.push(conjugate);
        }
      }
    }
    assert.equal(BigInt(seen.size), c.classSize);
    for (const p of queue) {
      const key = permutationKey(p);
      assert(!result.has(key), 'Native coset classes must be disjoint');
      result.set(key, c.index);
    }
  }
  assert.equal(BigInt(result.size), W.orderBigInt);
  return result;
}
