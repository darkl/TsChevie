// Ordered stabilizer transversals follow PermGroups.jl v0.2.20 (MIT),
// src/PermGroups.jl:245–319,820–830 and src/Groups.jl:367–391.
// Copyright (c) 2025 Jean Michel and contributors. See LICENSES/Chevie.jl.txt.
import type { Permutation } from './Coxeter.js';
import { compareWords } from './Inputs.js';
import {
  isIdentityPermutation,
  permutationIdentity,
  pointStabilizer,
  type PermutationGroupWork,
} from './PermutationGroup.js';
import { composePermutation } from './WeylEnumeration.js';

/** Random access to the surviving elements in the ambient enumeration order. */
export interface PermutationIndex {
  readonly size: bigint;
  at(index: bigint): Permutation;
  indexOf(p: Permutation): bigint;
}

interface Link {
  readonly point: number;
  readonly generators: Permutation[];
  readonly orbit: Map<number, Permutation>;
  readonly inverse: Map<number, Permutation>;
}

/** Breadth-first extension preserves the representatives chosen before
 * adjoining a new strong generator. Rebuilding from scratch can change labels. */
function extend(link: Link, work: PermutationGroupWork): void {
  for (const [x, t] of link.orbit) {
    for (const g of link.generators) {
      const y = g[x];
      if (!link.orbit.has(y)) {
        work.pointOrbit(link.orbit.size + 1);
        const path = work.compose(t, g);
        link.orbit.set(y, path);
        link.inverse.set(y, work.inverse(path));
      }
    }
  }
}

function newLink(point: number, generators: Permutation[], work: PermutationGroupWork): Link {
  work.pointOrbit(1);
  const id = permutationIdentity(generators[0].length);
  const link: Link = {
    point,
    generators,
    orbit: new Map([[point, id]]),
    inverse: new Map([[point, id]]),
  };
  extend(link, work);
  return link;
}

/** Find the first unresolved Schreier generator at this level. Strip
 * its known right factors until it moves a point beyond its known orbit. */
function missing(
  chain: readonly Link[],
  i: number,
  work: PermutationGroupWork,
): { readonly element: Permutation; readonly depth: number } | undefined {
  const link = chain[i];
  for (const [x, t] of link.orbit) {
    for (const g of link.generators) {
      const undo = link.inverse.get(g[x]);
      if (undo === undefined) {
        throw new Error('An ordered transversal was incomplete');
      }
      let element = work.compose(work.compose(t, g), undo);
      for (let j = i + 1; j < chain.length; j++) {
        const { point, inverse } = chain[j];
        if (element[point] !== point) {
          const factor = inverse.get(element[point]);
          if (factor === undefined) {
            return { element, depth: j };
          }
          element = work.compose(element, factor);
        }
      }
      if (!isIdentityPermutation(element)) {
        return { element, depth: chain.length };
      }
    }
  }
  return undefined;
}

function firstMoved(g: Permutation): number {
  const i = g.findIndex((x, j) => x !== j);
  if (i < 0) {
    throw new Error('A new base point requires a nonidentity generator');
  }
  return i;
}

/** Deterministic Schreier-Sims completion, with the generator-induced
 * base used by Chevie.jl. This order matters even for a single D4. */
function orderedChain(input: readonly Permutation[], work: PermutationGroupWork): Link[] {
  const chain: Link[] = [];
  for (const g of input) {
    if (chain.every(({ point }) => g[point] === point)) {
      const generators = input.filter((h) => chain.every(({ point }) => h[point] === point));
      chain.push(newLink(firstMoved(g), generators, work));
    }
  }
  let i = chain.length - 1;
  while (i >= 0) {
    const step = missing(chain, i, work);
    if (step === undefined) {
      i--;
      continue;
    }
    for (let j = i + 1; j <= step.depth; j++) {
      if (j === chain.length) {
        chain.push(newLink(firstMoved(step.element), [step.element], work));
      } else {
        chain[j].generators.push(step.element);
        extend(chain[j], work);
      }
    }
    i = step.depth;
  }
  return chain;
}

interface Level {
  readonly point: number;
  readonly ordered: readonly Permutation[];
  readonly allowed: ReadonlyMap<number, Permutation>;
}

/** Index H inside G in the order of elements(G) filtered by H. The
 * chains have the same base. At a prefix G_i u containing H_i t, the
 * images under H_i t select a subset of the ordered G_i transversal.
 * Each surviving choice has |H_(i+1)| completions by orbit-stabilizer.
 * No list of elements of G or of H is required. */
export function indexPermutationGroup(
  degree: number,
  ambient: readonly Permutation[],
  subgroup: readonly Permutation[] | undefined,
  work: PermutationGroupWork,
): PermutationIndex {
  const levels: Level[] = [];
  let size = 1n,
    generators = subgroup;
  for (const link of orderedChain(ambient, work)) {
    if (link.orbit.size === 1) {
      continue;
    }
    const ordered = [...link.orbit.values()].sort(compareWords);
    let allowed: ReadonlyMap<number, Permutation> = link.orbit;
    if (generators !== undefined) {
      const step = pointStabilizer(degree, link.point, generators, work);
      allowed = step.orbit;
      generators = step.generators;
    }
    levels.push({ point: link.point, ordered, allowed });
    size *= BigInt(allowed.size);
  }
  if (generators !== undefined && generators.length !== 0) {
    throw new Error('The ambient base did not determine the subgroup action');
  }

  function locate(query: bigint | Permutation): { index: bigint; permutation: Permutation } {
    let width = size,
      index = 0n,
      t = permutationIdentity(degree),
      u = t;
    for (const { point, ordered, allowed } of levels) {
      width /= BigInt(allowed.size);
      const images = new Map<number, Permutation>();
      for (const [x, path] of allowed) {
        images.set(t[x], path);
      }
      let matched = false;
      for (const v of ordered) {
        const y = u[v[point]],
          h = images.get(y);
        if (h === undefined) {
          continue;
        }
        let chosen: boolean;
        if (typeof query === 'bigint') {
          chosen = query < index + width;
        } else {
          chosen = y === query[point];
        }
        if (chosen) {
          u = composePermutation(v, u);
          t = composePermutation(h, t);
          matched = true;
          break;
        }
        index += width;
      }
      if (!matched) {
        throw new RangeError('The supplied permutation is outside the indexed group');
      }
    }
    if (u.some((image, i) => image !== t[i])) {
      throw new Error('Inconsistent ambient and lattice transversal representatives');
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
