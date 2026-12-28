// Root-set stabilization follows MIT Chevie.jl src/PermRoot.jl, normalizer.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import type { Coxeter, Permutation } from '../../../coxeter/Coxeter.js';
import { preservePositiveBase } from '../../../rootdata/semisimple/geometric/SemisimpleWeyl.js';
import { identityAction, isIdentity, type NormalizerWork } from './PermutationWork.js';

/** General nonparabolic fallback: Schreier stabilizers of subsystem root sets.
 * Only the conjugate subsystem orbit is visited. Normalizing each Schreier
 * generator projects it homomorphically to the chosen complement. */
export function subsystemComplement(
  W: Coxeter,
  roots: readonly number[],
  base: readonly number[],
  subgroupOrder: bigint,
  work: NormalizerWork,
): { readonly generators: readonly Permutation[]; readonly order: bigint } {
  const generators = new Map<string, Permutation>();
  let size = 1;
  for (const { target, loop } of subsystemArrows(W, roots, work)) {
    size = Math.max(size, target.index + 1);
    work.take(W.roots.length);
    const c = preservePositiveBase(W.datum, base, loop);
    if (!isIdentity(c)) {
      generators.set(c.join(','), c);
    }
  }
  const denominator = BigInt(size) * subgroupOrder;
  if (W.orderBigInt % denominator !== 0n) {
    throw new Error('Subsystem orbit-stabilizer did not give an integral normalizer quotient');
  }
  return { generators: [...generators.values()], order: W.orderBigInt / denominator };
}

/** A conjugate-subsystem edge, with a full-root transporter and Schreier loop. */
export interface SubsystemArrow {
  readonly target: {
    readonly roots: readonly number[];
    readonly transporter: Permutation;
    readonly index: number;
  };
  readonly loop: Permutation;
}
/** Shared exact root-set orbit traversal; no ambient group elements are listed. */
export function* subsystemArrows(
  W: Coxeter,
  roots: readonly number[],
  work: NormalizerWork,
): Generator<SubsystemArrow, void, undefined> {
  const objects = new Map<
      string,
      { roots: readonly number[]; transporter: Permutation; index: number }
    >(),
    first = [...roots].sort((a, b) => a - b);
  work.object(1, 'subsystemObjects');
  objects.set(first.join(','), { roots: first, transporter: identityAction(W), index: 0 });
  for (const object of objects.values()) {
    for (const g of W.permgens) {
      work.take(object.roots.length);
      const images = object.roots.map((r) => g[r]).sort((a, b) => a - b),
        key = images.join(','),
        transported = work.compose(object.transporter, g);
      let next = objects.get(key);
      if (next === undefined) {
        work.object(objects.size + 1, 'subsystemObjects');
        next = { roots: images, transporter: transported, index: objects.size };
        objects.set(key, next);
      }
      const loop = work.compose(transported, work.inverse(next.transporter));
      yield { target: next, loop };
    }
  }
}
