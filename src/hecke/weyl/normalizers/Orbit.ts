// Root-set stabilization follows MIT Chevie.jl src/PermRoot.jl, normalizer.
// Copyright (c) 2025 Jean Michel and contributors. See LICENSES/Chevie.jl.txt.
import type { Coxeter, Permutation, Word } from '../../../coxeter/Coxeter.js';
import { rootSubsystem } from '../../../rootdata/RootSubsystem.js';
import { preservePositiveBase } from '../../../rootdata/semisimple/geometric/SemisimpleWeyl.js';
import { parabolicSteps } from './Parabolic.js';
import {
  generatedOrder,
  identityAction,
  isIdentity,
  type NormalizerWork,
} from './PermutationWork.js';

interface Vertex {
  readonly indices: readonly number[];
  readonly transporter: Permutation;
}
interface Step {
  readonly action: Permutation;
  readonly target: readonly number[];
}
/** The exact object used for the local stabilizer and transporter. */
export type OrbitSource =
  | { readonly kind: 'parabolicObjects'; readonly indices: readonly number[] }
  | {
      readonly kind: 'subsystemObjects';
      readonly indices: readonly number[];
      readonly base: readonly number[];
    };

interface Complement {
  readonly generators: readonly Permutation[];
  readonly order: bigint;
  readonly transporter: Permutation | undefined;
}

/** Outside the parabolic case, vertices are the full sets of subsystem roots. */
function* subsystemSteps(
  W: Coxeter,
  roots: readonly number[],
  work: NormalizerWork,
): Generator<Step, void, undefined> {
  for (const action of W.permgens) {
    work.take(roots.length);
    yield { action, target: roots.map((r) => action[r]).sort((a, b) => a - b) };
  }
}

/** One Schreier traversal supplies both the based stabilizer and a path to the
 * requested vertex. Standard parabolic objects use Howlett arrows on simple
 * subsets. General root-set loops still need projection to their based part.
 * All vertices, including the optional target, use sorted local indices. */
export function complementOrbit(
  W: Coxeter,
  source: OrbitSource,
  destination: readonly number[] | undefined,
  work: NormalizerWork,
): Complement {
  const { kind, indices: initial } = source,
    first = initial.join(','),
    target = destination?.join(','),
    identity = identityAction(W);
  if (kind === 'parabolicObjects' && (initial.length === 0 || initial.length === W.rank.length)) {
    let transporter: Permutation | undefined;
    if (first === target) {
      transporter = identity;
    }
    if (initial.length === 0) {
      return { generators: W.permgens, order: W.orderBigInt, transporter };
    }
    return { generators: [], order: 1n, transporter };
  }

  const objects = new Map<string, Vertex>(),
    longest = new Map<string, Word>(),
    generators = new Map<string, Permutation>();
  work.object(1, kind);
  objects.set(first, { indices: initial, transporter: identity });
  for (const vertex of objects.values()) {
    let steps: Iterable<Step>;
    if (kind === 'parabolicObjects') {
      steps = parabolicSteps(W, vertex.indices, longest);
    } else {
      steps = subsystemSteps(W, vertex.indices, work);
    }
    for (const step of steps) {
      const key = step.target.join(','),
        transported = work.compose(vertex.transporter, step.action);
      let next = objects.get(key);
      if (next === undefined) {
        work.object(objects.size + 1, kind);
        next = { indices: step.target, transporter: transported };
        objects.set(key, next);
      }
      let loop: Permutation = work.compose(transported, work.inverse(next.transporter));
      if (kind === 'subsystemObjects') {
        work.take(W.roots.length);
        loop = preservePositiveBase(W.datum, source.base, loop);
      }
      if (!isIdentity(loop)) {
        generators.set(loop.join(','), loop);
      }
    }
  }
  const result = [...generators.values()];
  let transporter: Permutation | undefined;
  if (target !== undefined) {
    transporter = objects.get(target)?.transporter;
  }
  if (kind === 'parabolicObjects') {
    // Only the standard positions are counted, not all conjugate subgroups.
    return { generators: result, order: generatedOrder(W, result, work), transporter };
  }
  const subgroupOrder = rootSubsystem(W.datum, source.base).W.orderBigInt,
    denominator = BigInt(objects.size) * subgroupOrder;
  if (W.orderBigInt % denominator !== 0n) {
    throw new Error('Subsystem orbit-stabilizer did not give an integral normalizer quotient');
  }
  return { generators: result, order: W.orderBigInt / denominator, transporter };
}
