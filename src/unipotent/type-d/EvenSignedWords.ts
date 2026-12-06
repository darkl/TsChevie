// W(D_n) class-word conventions follow MIT Chevie.jl tbl/weyld.jl.
// (C) Jean Michel, Frank Luebeck, Goetz Pfeiffer 1994-2001.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import type { EvenSignedParameter } from '../classical/characters/ClassicalSymbols.js';

/**
 * Minimal signed-cycle representative in zero-based D-fork numbering. Split
 * class 0 meets the A_(n-1) parabolic on [0,2,3,...]; class 1 meets [1,2,3,...].
 * Negative cycles occur in pairs, so the word always lies in the even subgroup.
 */
export function evenSignedClassWord(parameter: EvenSignedParameter): readonly number[] {
  const word: number[] = [];
  let first = 1;

  for (const length of [...parameter.partitions[1]].reverse()) {
    if (first === 1) {
      for (let s = 2; s <= length; s++) {
        word.push(s);
      }
    } else {
      for (let s = first; s >= 3; s--) {
        word.push(s);
      }

      for (let s = 1; s <= first + length - 1; s++) {
        word.push(s);
      }
    }

    first += length;
  }

  for (const length of parameter.partitions[0]) {
    const parity = length % 2;

    for (let s = 1; s <= length - 1 - parity; s += 2) {
      word.push(first + s);
    }

    for (let s = 2; s <= length + parity - 2; s += 2) {
      word.push(first + s);
    }

    first += length;
  }

  if (word[0] === 2) {
    word[0] = 1;
  }

  if (parameter.degeneracy === 1) {
    word[0] = 2;
  }

  return Object.freeze(word.map((s) => s - 1));
}

/**
 * Classify a D-fork reflection word by signed natural-coordinate cycles.
 * If every cycle is positive and even, diagonal sign conjugation to an
 * ordinary permutation determines the split class. Its parity is independent
 * of the chosen starting sign because each cycle length is even. Ordinary
 * positive permutations meet the second-end parabolic, hence have index 1.
 */
export function evenSignedWordClass(rank: number, word: readonly number[]): EvenSignedParameter {
  return evenSignedImageClass(evenSignedWordImage(rank, word));
}

/** Apply a zero-based D-fork word to signed natural coordinates, in row multiplication order. */
export function evenSignedWordImage(rank: number, word: readonly number[]): readonly number[] {
  let image = Array.from({ length: rank }, (_, i) => i + 1);

  for (const root of word) {
    image = image.map((value) => {
      const coordinate = Math.abs(value);
      const sign = Math.sign(value);
      let left = root;
      let epsilon = 1;

      if (root === 0) {
        left = 1;
        epsilon = -1;
      }

      if (coordinate === left) {
        return sign * epsilon * (left + 1);
      }

      if (coordinate === left + 1) {
        return sign * epsilon * left;
      }

      return value;
    });
  }

  return image;
}

/**
 * Recover the positive/negative cycle partitions and the split-class parity
 * of a signed coordinate image. Ordinary positive even cycles have index 1.
 */
export function evenSignedImageClass(image: readonly number[]): EvenSignedParameter {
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
  let result: EvenSignedParameter = { partitions: [positive, negative] };

  if (negative.length === 0 && positive.every((length) => length % 2 === 0)) {
    let degeneracy: 0 | 1 = 1;

    if (diagonalParity === 1) {
      degeneracy = 0;
    }

    result = { ...result, degeneracy };
  }

  return result;
}

/**
 * Reduce an even signed coordinate permutation to a D-fork word. Fix rightmost
 * positions successively using B generators, then move the sign generator to
 * the right; conjugating s1 by it gives s0. Even parity leaves no outer factor.
 * @throws RangeError when the image is not an even signed permutation.
 */
export function evenSignedImageWord(image: readonly number[]): readonly number[] {
  if (
    new Set(image.map(Math.abs)).size !== image.length ||
    Array.from(image).some(
      (x) => !Number.isSafeInteger(x) || Math.abs(x) < 1 || Math.abs(x) > image.length,
    ) ||
    image.filter((x) => x < 0).length % 2 !== 0
  ) {
    throw new RangeError('Expected an even signed coordinate permutation');
  }

  let current = [...image];
  const reduction: number[] = [];
  const apply = (root: number): void => {
    reduction.push(root);
    current = current.map((value) => {
      const index = Math.abs(value);
      const sign = Math.sign(value);

      if (root === 0 && index === 1) {
        return -value;
      }

      if (root > 0 && index === root) {
        return sign * (root + 1);
      }

      if (root > 0 && index === root + 1) {
        return sign * root;
      }

      return value;
    });
  };

  for (let i = current.length; i > 0; i--) {
    const value = current[i - 1];

    if (value < 0) {
      for (let j = Math.abs(value) - 1; j >= 1; j--) {
        apply(j);
      }

      apply(0);

      for (let j = 1; j < i; j++) {
        apply(j);
      }
    } else {
      for (let j = value; j < i; j++) {
        apply(j);
      }
    }
  }

  let pending = false;
  const word: number[] = [];
  for (const root of reduction.reverse()) {
    if (root === 0) {
      pending = !pending;
    } else if (root === 1 && pending) {
      word.push(0);
    } else {
      word.push(root);
    }
  }

  return Object.freeze(word);
}
