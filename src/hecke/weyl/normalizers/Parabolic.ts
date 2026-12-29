// The standard-parabolic category follows MIT Chevie.jl src/CoxGroups.jl.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import type { Coxeter, Permutation, Word } from '../../../coxeter/Coxeter.js';
import { integerKernel } from '../../../algebra/IntegerLattice.js';
import { parabolicLongestWord } from '../../../rootdata/semisimple/geometric/SemisimpleWeyl.js';
import { identityAction, type NormalizerWork } from './PermutationWork.js';

export interface ParabolicPosition {
  readonly isParabolic: boolean;
  readonly simple: readonly number[];
  readonly transporter: Permutation;
}
/** A generic integral point of the annihilator identifies the parabolic closure.
 * Negative-simple descent moves it to the dominant face without Weyl enumeration.
 * Its zero roots equal R exactly when R is parabolic. */
export function parabolicPosition(
  W: Coxeter,
  roots: readonly number[],
  base: readonly number[],
  work: NormalizerWork,
): ParabolicPosition {
  const kernel = integerKernel(
      base.map((r) => W.roots[r]),
      W.rank.length,
    ).basis,
    values = W.roots.map((r) =>
      kernel.map((v) => {
        work.take(r.length);
        return r.reduce((sum, x, i) => sum + BigInt(x) * BigInt(v[i]), 0n);
      }),
    );
  let scale = 2n;
  for (const row of values) {
    let sum = 0n;
    for (const value of row) {
      if (value < 0n) {
        sum -= value;
      } else {
        sum += value;
      }
    }
    if (sum + 1n > scale) {
      scale = sum + 1n;
    }
  }
  let vector = Array<bigint>(W.rank.length).fill(0n),
    power = 1n;
  for (const row of kernel) {
    vector = vector.map((x, i) => x + power * BigInt(row[i]));
    power *= scale;
  }
  const zeros = W.roots.filter((r) => {
    work.take(r.length);
    return r.reduce((sum, x, i) => sum + BigInt(x) * vector[i], 0n) === 0n;
  }).length;
  let transporter: Permutation = identityAction(W);
  for (let step = 0; ; step++) {
    const s = vector.findIndex((x) => x < 0n);
    if (s === -1) {
      break;
    }
    if (step >= W.N) {
      throw new Error('Dominant-face descent exceeded the positive-root count');
    }
    work.take(W.rank.length * W.rank.length);
    vector = W.matgens[s].map((row) => row.reduce((sum, x, i) => sum + BigInt(x) * vector[i], 0n));
    transporter = work.compose(transporter, W.permgens[s]);
  }
  return {
    isParabolic: zeros === roots.length,
    simple: Object.freeze(
      vector.flatMap((x, i) => {
        if (x === 0n) {
          return [i];
        }
        return [];
      }),
    ),
    transporter,
  };
}

/** Outgoing arrows at one standard base. A return arrow is its own inverse
 * and gives the relative simple reflection of a distinguished parabolic. */
export function* parabolicSteps(
  W: Coxeter,
  simple: readonly number[],
  longest: Map<string, Word> = new Map<string, Word>(),
): Generator<
  { readonly index: number; readonly action: Permutation; readonly target: readonly number[] },
  void,
  undefined
> {
  function long(indices: readonly number[]): Word {
    const ordered = [...indices].sort((a, b) => a - b),
      key = ordered.join(',');
    let word = longest.get(key);
    if (word === undefined) {
      word = parabolicLongestWord(W.datum, ordered);
      longest.set(key, word);
    }
    return word;
  }
  for (const index of W.rank) {
    if (simple.includes(index)) {
      continue;
    }
    const action = W.wordtoperm([...long(simple), ...long([...simple, index])]),
      target = simple.map((r) => action[r]).sort((a, b) => a - b);
    if (target.some((r) => r >= W.rank.length)) {
      throw new Error('A parabolic category arrow did not return a positive simple base');
    }
    yield { index, action, target };
  }
}
