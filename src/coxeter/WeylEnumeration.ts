import type { RootDatum } from '../rootdata/RootDatum.js';
import type { Permutation, Word } from './Coxeter.js';

/** One Weyl element and its shortest lexicographically first simple-reflection word. */
export interface EnumeratedWeylElement {
  readonly word: Word;
  readonly permutation: Permutation;
}

/** Breadth-first Weyl elements, indexed by their complete ambient root permutations. */
export interface WeylEnumeration {
  readonly elements: readonly EnumeratedWeylElement[];
  readonly positions: ReadonlyMap<string, number>;
}

/** Compose row-action permutations: first left, then right. Inputs have the same root domain. */
export function composePermutation(left: Permutation, right: Permutation): number[] {
  return left.map((image) => right[image]);
}

/** Invert a permutation already validated on its full root domain. */
export function inversePermutation(permutation: Permutation): number[] {
  const result = Array<number>(permutation.length);

  for (const [i, image] of permutation.entries()) {
    result[image] = i;
  }

  return result;
}

/**
 * Enumerate a finite Weyl group breadth first, retaining its full root action.
 * Ambient lattice coordinates and central directions do not change the Weyl
 * element order. The identity has index zero; words use ascending generators.
 * @throws RangeError before enumeration if the positive integer budget is invalid or too small.
 */
export function enumerateWeylGroup(
  W: RootDatum,
  maximumElements: number = 100_000,
): WeylEnumeration {
  if (
    !Number.isSafeInteger(maximumElements) ||
    maximumElements < 1 ||
    W.orderBigInt > BigInt(maximumElements)
  ) {
    throw new RangeError('Group exceeds the enumeration limit');
  }

  const identity = Object.freeze(Array.from({ length: W.roots.length }, (_, i) => i));
  const elements: EnumeratedWeylElement[] = [
    Object.freeze({ word: Object.freeze([]), permutation: identity }),
  ];
  const positions = new Map([[identity.join(','), 0]]);

  for (const element of elements) {
    for (const [i, generator] of W.generators.entries()) {
      const permutation = composePermutation(element.permutation, generator);
      const key = permutation.join(',');

      if (!positions.has(key)) {
        positions.set(key, elements.length);
        elements.push(
          Object.freeze({
            word: Object.freeze([...element.word, i]),
            permutation: Object.freeze(permutation),
          }),
        );
      }
    }
  }

  return Object.freeze({ elements: Object.freeze(elements), positions });
}
