// The standard-parabolic category follows MIT Chevie.jl src/CoxGroups.jl.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import type { Coxeter, Permutation, Word } from '../../../coxeter/Coxeter.js';
import { integerKernel } from '../../../algebra/IntegerLattice.js';
import { parabolicLongestWord } from '../../../rootdata/semisimple/geometric/SemisimpleWeyl.js';
import {
  generatedOrder,
  identityAction,
  isIdentity,
  type NormalizerWork,
} from './PermutationWork.js';

interface Position {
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
): Position {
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
interface CategoryResult {
  readonly generators: readonly Permutation[];
  readonly order: bigint;
}
/** Schreier loops of the Howlett parabolic groupoid generate the entire
 * positive-base stabilizer. They need not form a Coxeter system: the stronger
 * distinguished-subset condition of CHEVIE relative_group is not assumed. */
export function parabolicComplement(
  W: Coxeter,
  simple: readonly number[],
  work: NormalizerWork,
): CategoryResult {
  if (simple.length === 0) {
    return { generators: W.permgens, order: W.orderBigInt };
  }
  if (simple.length === W.rank.length) {
    return { generators: [], order: 1n };
  }
  const generators = new Map<string, Permutation>();
  for (const { loop } of parabolicArrows(W, simple, work)) {
    if (!isIdentity(loop)) {
      generators.set(loop.join(','), loop);
    }
  }
  const result = [...generators.values()];
  return { generators: result, order: generatedOrder(W, result, work) };
}

/** One arrow in the finite standard-parabolic groupoid, with its Schreier loop. */
export interface ParabolicArrow {
  readonly target: { readonly simple: readonly number[]; readonly transporter: Permutation };
  readonly loop: Permutation;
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

/** Shared lazy groupoid traversal for normalizers and exact parabolic transport. */
export function* parabolicArrows(
  W: Coxeter,
  simple: readonly number[],
  work: NormalizerWork,
): Generator<ParabolicArrow, void, undefined> {
  const first = [...simple].sort((a, b) => a - b),
    objects = new Map<string, { simple: readonly number[]; transporter: Permutation }>(),
    longest = new Map<string, Word>();
  work.object(1, 'parabolicObjects');
  objects.set(first.join(','), { simple: first, transporter: identityAction(W) });
  for (const object of objects.values()) {
    for (const { action, target } of parabolicSteps(W, object.simple, longest)) {
      const key = target.join(','),
        transported = work.compose(object.transporter, action);
      let next = objects.get(key);
      if (next === undefined) {
        work.object(objects.size + 1, 'parabolicObjects');
        next = { simple: target, transporter: transported };
        objects.set(key, next);
      }
      const loop = work.compose(transported, work.inverse(next.transporter));
      yield { target: next, loop };
    }
  }
}
