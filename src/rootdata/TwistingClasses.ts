// Normalizer-quotient conventions follow MIT Chevie.jl src/Cosets.jl.
// Jean Michel & Goetz Pfeiffer (C) 1994-2012.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import type { Permutation, Word } from '../coxeter/Coxeter.js';
import {
  composePermutation,
  enumerateWeylGroup,
  inversePermutation,
  type WeylEnumeration,
} from '../coxeter/WeylEnumeration.js';
import type { RootDatum } from './RootDatum.js';

function position(group: WeylEnumeration, permutation: Permutation): number {
  const index = group.positions.get(permutation.join(','));

  if (index === undefined) {
    throw new Error('Normalizer computation left the ambient Weyl group');
  }

  return index;
}

function subgroupGenerators(group: WeylEnumeration, members: readonly number[]): number[] {
  const generators: number[] = [];
  const generated = new Set([0]);

  // Each added generator enlarges the subgroup by an index of at least two.
  // Reclose under the growing generator list instead of using every subgroup
  // element as an orbit generator.
  for (const candidate of members) {
    if (generated.has(candidate)) {
      continue;
    }

    generators.push(candidate);
    const queue = [...generated];

    for (const element of queue) {
      for (const generator of generators) {
        const next = position(
          group,
          composePermutation(
            group.elements[element].permutation,
            group.elements[generator].permutation,
          ),
        );

        if (!generated.has(next)) {
          generated.add(next);
          queue.push(next);
        }
      }
    }
  }

  return generators;
}

/**
 * Return canonical ambient words for the rational forms of a positive root base.
 * Its set stabilizer C is a complement to the subsystem Weyl group in its
 * normalizer, hence realizes N_W(R)/W(R). Candidates wF preserve that base;
 * conjugation by C gives the twisted quotient classes, including transported
 * embeddings when F itself moves the base. Use the full ambient root domain.
 * @throws RangeError if the ambient Weyl group exceeds the enumeration budget.
 */
export function twistingWords(
  W: RootDatum,
  base: readonly number[],
  phi: Permutation,
  maximumElements: number,
): readonly Word[] {
  const group = enumerateWeylGroup(W, maximumElements);
  const simple = new Set(base);
  const complement: number[] = [];
  const candidates: number[] = [];

  for (const [i, element] of group.elements.entries()) {
    if (base.every((root) => simple.has(element.permutation[root]))) {
      complement.push(i);
    }

    if (base.every((root) => simple.has(phi[element.permutation[root]]))) {
      candidates.push(i);
    }
  }

  if (candidates.length === 0) {
    return Object.freeze([]);
  }

  if (candidates.length !== complement.length) {
    throw new Error('Normalizing Frobenius actions must form a normalizer-quotient coset');
  }

  const inversePhi = inversePermutation(phi);
  const actions = subgroupGenerators(group, complement).map((i) => {
    const h = group.elements[i].permutation;
    return {
      inverse: inversePermutation(h),
      transported: composePermutation(composePermutation(phi, h), inversePhi),
    };
  });
  const candidateSet = new Set(candidates);
  const seen = new Set<number>();
  const words: Word[] = [];

  // Candidates follow ambient shortlex order, so the first unseen element is
  // the canonical representative of its class. Positive powers of the finite
  // conjugation generators reach the complete orbit, including inverse steps.
  for (const candidate of candidates) {
    if (seen.has(candidate)) {
      continue;
    }

    words.push(group.elements[candidate].word);
    seen.add(candidate);
    const orbit = [candidate];

    for (const element of orbit) {
      for (const action of actions) {
        // h^-1 (wF) h = (h^-1 w FhF^-1) F in the row-action convention.
        const next = position(
          group,
          composePermutation(
            composePermutation(action.inverse, group.elements[element].permutation),
            action.transported,
          ),
        );

        if (!candidateSet.has(next)) {
          throw new Error('Twisted normalizer conjugation changed the subsystem');
        }

        if (!seen.has(next)) {
          seen.add(next);
          orbit.push(next);
        }
      }
    }
  }

  return Object.freeze(words);
}
