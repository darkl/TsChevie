// Positive-base descent follows MIT Chevie.jl src/Semisimple.jl.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import {
  bigIdentity,
  bigMultiply,
  freezeMatrix,
  toBig,
  toNumbers,
  type Matrix,
} from '../../../algebra/Matrix.js';
import { Coxeter, type Permutation, type Word } from '../../../coxeter/Coxeter.js';
import { composePermutation } from '../../../coxeter/WeylEnumeration.js';
import type { RootDatum } from '../../RootDatum.js';
import type { SemisimpleComponent } from './SemisimpleTypes.js';

const coxeterGroups = new WeakMap<RootDatum, Coxeter>();
const reflectionWords = new WeakMap<RootDatum, Map<number, Word>>();

/** Identity root action, including an empty domain for pure tori. */
export function identityPermutation(W: RootDatum): number[] {
  return Array.from({ length: W.roots.length }, (_, i) => i);
}

/** Use the existing Coxeter descent algorithm without enumerating any Weyl elements. */
export function reducedWord(W: RootDatum, permutation: Permutation): Word {
  let group = coxeterGroups.get(W);

  if (group === undefined) {
    group = new Coxeter(W.cartan);
    coxeterGroups.set(W, group);
  }

  return Object.freeze(group.permtoword(permutation));
}

/** Full root permutation of an internal, already validated ambient word. */
export function wordPermutation(W: RootDatum, word: Word): number[] {
  let result = identityPermutation(W);

  for (const i of word) {
    result = composePermutation(result, W.generators[i]);
  }

  return result;
}

/** Express a root reflection by descending its positive root to a simple root. */
export function reflectionWord(W: RootDatum, root: number): Word {
  let cache = reflectionWords.get(W);

  if (cache === undefined) {
    cache = new Map<number, Word>();
    reflectionWords.set(W, cache);
  }

  root %= W.N;
  const cached = cache.get(root);

  if (cached !== undefined) {
    return cached;
  }

  const path: number[] = [];
  let current = root;
  const heights = W.rootdec.map((r) => r.reduce((sum, x) => sum + x, 0));

  while (current >= W.semisimpleRank) {
    const i = W.generators.findIndex(
      (g) => g[current] < W.N && heights[g[current]] < heights[current],
    );

    if (i < 0) {
      throw new Error('A nonsimple positive root has no lowering reflection');
    }

    path.push(i);
    current = W.generators[i][current];
  }

  const result = Object.freeze([...path, current, ...[...path].reverse()]);
  cache.set(root, result);
  return result;
}

/** Longest element of an embedded standard parabolic, found only by root descents. */
export function parabolicLongestWord(W: RootDatum, indices: readonly number[]): Word {
  let permutation = identityPermutation(W);

  while (true) {
    const i = indices.find((j) => permutation[j] < W.N);

    if (i === undefined) {
      return reducedWord(W, permutation);
    }

    permutation = composePermutation(W.generators[i], permutation);
  }
}

/** Full ambient character action of an internal validated simple-reflection word. */
export function wordMatrix(W: RootDatum, word: Word): Matrix {
  let matrix = bigIdentity(W.rank);

  for (const i of word) {
    matrix = bigMultiply(matrix, toBig(W.reflectionMatrices[i]));
  }

  return freezeMatrix(toNumbers(matrix));
}

/** Attach the actual full lattice action to a canonical ambient reduced word. */
export function componentRepresentative(
  W: RootDatum,
  permutation: Permutation,
): SemisimpleComponent {
  const word = reducedWord(W, permutation);
  return Object.freeze({
    word,
    matrix: wordMatrix(W, word),
    rootPermutation: Object.freeze([...permutation]),
  });
}

/** Remove connected left descents while retaining the full ambient component action. */
export function preservePositiveBase(
  W: RootDatum,
  base: readonly number[],
  candidate: Permutation,
): Permutation {
  let result = candidate;

  // Remove left descents in the connected subsystem. For a normalizing
  // element, the minimal representative of W(C^0)*candidate preserves its
  // positive base. This complement still records its action on central tori.
  while (true) {
    const root = base.find((i) => result[i] >= W.N);

    if (root === undefined) {
      return result;
    }

    result = composePermutation(wordPermutation(W, reflectionWord(W, root)), result);
  }
}
