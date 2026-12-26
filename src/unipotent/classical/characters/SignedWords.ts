// Signed Weyl conventions follow MIT Chevie.jl tbl/weylbc.jl and tbl/weyld.jl.
// Jean Michel & Goetz Pfeiffer (C) 1994-2012.
// (C) Jean Michel, Frank Luebeck, Goetz Pfeiffer 1994-2001.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import { equalMatrices } from '../../../algebra/Matrix.js';
import { cartanmat } from '../../../coxeter/CartanFamilies.js';
import type { RootDatum } from '../../../rootdata/RootDatum.js';
import { bipartitions, type Bipartition } from './ClassicalSymbols.js';

/** Signed-cycle partitions, with the diagonal parity needed to distinguish split D classes. */
export interface SignedCycleData {
  readonly partitions: Bipartition;
  /** Parity of negative choices when making each positive cycle an ordinary cycle. */
  readonly diagonalParity: number;
}

/**
 * Match a B/C chain to its family's paired Cartan frame. Rank-two B and C have
 * isomorphic diagrams but exchange their special generators; comparing the
 * actual Cartan entries retains the chosen long/short convention. The same
 * comparison transports arbitrary reordered simple roots in every rank.
 */
export function signedRootFrame(group: RootDatum, type: 'B' | 'C'): readonly number[] {
  const roots = group.components[0].indices;
  const expected = cartanmat(type, roots.length);

  for (const chain of [roots, [...roots].reverse()]) {
    const actual = chain.map((i) => chain.map((j) => group.cartan[i][j]));
    if (equalMatrices(actual, expected)) {
      return Object.freeze([...chain]);
    }
  }

  throw new Error('The B/C principal Green frame must match its paired Cartan matrix');
}

/** Signed coordinate action of the written Weyl word, with the multiple-edge tip first. */
export function signedWordImage(
  chain: readonly number[],
  word: readonly number[],
): readonly number[] {
  let image = Array.from({ length: chain.length }, (_, i) => i + 1);

  for (const root of word) {
    const k = chain.indexOf(root);
    image = image.map((value) => {
      const index = Math.abs(value);
      const sign = Math.sign(value);

      if (k === 0 && index === 1) {
        return -value;
      }

      if (k > 0 && index === k) {
        return sign * (k + 1);
      }

      if (k > 0 && index === k + 1) {
        return sign * k;
      }

      return value;
    });
  }

  return image;
}

/**
 * Express a signed permutation in the tip-first B/C generators of the supplied root frame.
 * The image uses signed, one-based natural coordinates and row multiplication.
 */
export function signedPermutationWord(
  image: readonly number[],
  chain: readonly number[],
): readonly number[] {
  if (
    image.length !== chain.length ||
    new Set(image.map(Math.abs)).size !== image.length ||
    image.some((x) => !Number.isSafeInteger(x) || Math.abs(x) < 1 || Math.abs(x) > image.length)
  ) {
    throw new RangeError('Expected a signed permutation of the root frame');
  }
  const p = [...image],
    word: number[] = [];
  for (let last = p.length - 1; last >= 0; last--) {
    let at = p.findIndex((x) => Math.abs(x) === last + 1);
    const swap = (i: number): void => {
      [p[i - 1], p[i]] = [p[i], p[i - 1]];
      word.push(chain[i]);
    };
    if (p[at] < 0) {
      while (at > 0) {
        swap(at--);
      }
      p[0] = -p[0];
      word.push(chain[0]);
    }
    while (at < last) {
      swap(++at);
    }
  }
  if (JSON.stringify(signedWordImage(chain, word)) !== JSON.stringify(image)) {
    throw new Error('Signed word did not recover its certified coordinate action');
  }
  return Object.freeze(word);
}

/**
 * Classify an already validated signed coordinate permutation. Cycle lengths
 * are sorted decreasingly in each alphabet. The diagonal parity is preserved
 * for D's separate split-class correction; B/C uses only the two partitions.
 */
export function signedImageCycles(image: readonly number[]): SignedCycleData {
  const rank = image.length;
  const positive: number[] = [];
  const negative: number[] = [];
  const seen = new Set<number>();
  let diagonalParity = 0;

  for (let first = 1; first <= rank; first++) {
    if (seen.has(first)) {
      continue;
    }

    let current = first;
    let length = 0;
    let sign = 1;

    do {
      seen.add(current);
      length++;

      if (sign < 0) {
        diagonalParity = (diagonalParity + 1) % 2;
      }

      sign *= Math.sign(image[current - 1]);
      current = Math.abs(image[current - 1]);
    } while (current !== first);

    if (sign === 1) {
      positive.push(length);
    } else {
      negative.push(length);
    }
  }

  positive.sort((a, b) => b - a);
  negative.sort((a, b) => b - a);
  return { partitions: [positive, negative], diagonalParity };
}

/** Index the principal Green row in the common B/C bipartition order, including Spin B. */
export function signedOrdinaryGreenRow(chain: readonly number[], word: readonly number[]): number {
  const cycles = signedImageCycles(signedWordImage(chain, word)).partitions;
  const key = JSON.stringify(cycles);
  const row = bipartitions(chain.length).findIndex((pair) => JSON.stringify(pair) === key);
  if (row < 0) {
    throw new Error('A signed Weyl word must determine a principal Green row');
  }
  return row;
}
