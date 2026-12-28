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
  const objects = new Map<string, { roots: readonly number[]; transporter: Permutation }>(),
    generators = new Map<string, Permutation>(),
    first = [...roots].sort((a, b) => a - b);
  work.object(1, 'subsystemObjects');
  objects.set(first.join(','), { roots: first, transporter: identityAction(W) });
  for (const object of objects.values()) {
    for (const g of W.permgens) {
      work.take(object.roots.length);
      const images = object.roots.map((r) => g[r]).sort((a, b) => a - b),
        key = images.join(','),
        transported = work.compose(object.transporter, g);
      let next = objects.get(key);
      if (next === undefined) {
        work.object(objects.size + 1, 'subsystemObjects');
        next = { roots: images, transporter: transported };
        objects.set(key, next);
      }
      const loop = work.compose(transported, work.inverse(next.transporter));
      work.take(W.roots.length);
      const c = preservePositiveBase(W.datum, base, loop);
      if (!isIdentity(c)) {
        generators.set(c.join(','), c);
      }
    }
  }
  const denominator = BigInt(objects.size) * subgroupOrder;
  if (W.orderBigInt % denominator !== 0n) {
    throw new Error('Subsystem orbit-stabilizer did not give an integral normalizer quotient');
  }
  return { generators: [...generators.values()], order: W.orderBigInt / denominator };
}
