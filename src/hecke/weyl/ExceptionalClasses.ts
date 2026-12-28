// ClassParameter algorithms from MIT Chevie.jl tbl/weylg2/f4/e6/e7/e8.jl.
// Copyright (C) 1994- The Chevie Team; (c) 2025 Jean Michel and contributors.
// Revision a0a6890387c924be4e12cf6857c9ede87456be10. See LICENSES/Chevie.jl.txt.
import type { Coxeter, Word } from '../../coxeter/Coxeter.js';

/** Fixed points are determined by orbit size; native cycletype omits them. */
function cycles(p: readonly number[], roots: readonly number[], negative: boolean): string {
  const seen = new Set<number>(),
    counts = new Map<number, number>(),
    N = p.length / 2;
  for (const first of roots) {
    if (seen.has(first)) {
      continue;
    }
    let i = first,
      length = 0;
    do {
      seen.add(i);
      length++;
      i = p[i];
      if (negative) {
        i = (i + N) % p.length;
      }
    } while (i !== first);
    if (length > 1) {
      counts.set(length, (counts.get(length) ?? 0) + 1);
    }
  }
  return JSON.stringify([...counts].sort(([a], [b]) => a - b));
}

/** Generate root orbits, without enumerating Weyl elements. */
function rootOrbits(W: Coxeter): readonly (readonly number[])[] {
  const seen = new Set<number>(),
    result: number[][] = [];
  for (let first = 0; first < W.roots.length; first++) {
    if (seen.has(first)) {
      continue;
    }
    const orbit = [first];
    seen.add(first);
    for (let i = 0; i < orbit.length; i++) {
      for (const generator of W.permgens) {
        const j = generator[orbit[i]];
        if (!seen.has(j)) {
          seen.add(j);
          orbit.push(j);
        }
      }
    }
    result.push(orbit);
  }
  return result;
}

/** E7 uses cycles of w and -w; F4/G2 retain both root orbits. The
 * complete native catalog certifies these keys. Reject any collision. */
export function exceptionalClassLookup(W: Coxeter, words: readonly Word[]): (word: Word) => bigint {
  const all = Array.from({ length: W.roots.length }, (_, i) => i),
    type = W.cartantype[0][0];
  let orbits: readonly (readonly number[])[] = [all];
  if (type === 'F' || type === 'G') {
    orbits = rootOrbits(W);
  }
  function key(word: Word): string {
    const p = W.wordtoperm(word),
      parts = orbits.map((roots) => cycles(p, roots, false));
    if (type === 'E' && W.rank.length === 7) {
      parts.push(cycles(p, all, true));
    }
    return parts.join('|');
  }
  let lookup: ReadonlyMap<string, bigint> | undefined;
  return (word) => {
    if (lookup === undefined) {
      const entries = new Map<string, bigint>();
      for (const [i, representative] of words.entries()) {
        const signature = key(representative);
        if (entries.has(signature)) {
          throw new Error('Ambiguous native exceptional class signature');
        }
        entries.set(signature, BigInt(i));
      }
      lookup = entries;
    }
    const index = lookup.get(key(word));
    if (index === undefined) {
      throw new RangeError('Word has no certified native exceptional class');
    }
    return index;
  };
}
