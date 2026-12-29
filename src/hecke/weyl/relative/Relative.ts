// Relative Coxeter systems follow MIT Chevie.jl src/Eigenspaces.jl and src/Cosets.jl.
// Copyright (c) 2025 Jean Michel and contributors. See LICENSES/Chevie.jl.txt.
import { Coxeter, type Permutation, type Word } from '../../../coxeter/Coxeter.js';
import { composePermutation } from '../../../coxeter/WeylEnumeration.js';
import { checkedWord } from '../../../coxeter/Inputs.js';
import { spets, type RootDatumCoset } from '../../../rootdata/RootDatumCoset.js';
import { subspets, type RootDatumSubcoset } from '../../../rootdata/RootDatumSubcoset.js';
import {
  identityPermutation,
  preservePositiveBase,
} from '../../../rootdata/semisimple/geometric/SemisimpleWeyl.js';
import { parabolicSteps } from '../normalizers/Parabolic.js';
import type { WeylRelativeCoset, WeylRelativeGroup } from './Factory.js';

/** Project the images of the outside simple roots by dropping the J coordinates.
 * Each difference must lie along the corresponding relative simple root. */
function relativeSystem(
  W: Coxeter,
  indices: readonly number[],
  generators: readonly Permutation[],
): Coxeter {
  return new Coxeter(
    generators.map((p, i) =>
      indices.map((s, j) => {
        const image = W.roots[p[s]];
        if (indices.some((r, k) => k !== i && image[r] !== Number(k === j))) {
          throw new Error('Relative reflection changed a transverse root coordinate');
        }
        return Number(i === j) - image[indices[i]];
      }),
    ),
  );
}

/** The sign of an outside root agrees with its nonzero quotient image. Thus an
 * ambient descent at I[i] removes a relative left descent at i. */
function decode(
  data: WeylRelativeGroup,
  generators: readonly Permutation[],
  action: Permutation,
): Word {
  const letters: number[] = [];
  for (;;) {
    const i = data.relativeIndices.findIndex((s) => action[s] >= data.parent.N);
    if (i < 0) {
      break;
    }
    if (letters.length >= data.group.N) {
      throw new Error('Relative descent exceeded the positive-root count');
    }
    letters.push(i);
    action = composePermutation(generators[i], action);
  }
  if (action.some((r, i) => r !== i)) {
    throw new Error('Relative descents did not recover the based normalizer word');
  }
  return Object.freeze(letters);
}

/** Build the entire based normalizer from the loops at one distinguished object. */
function presentation(
  W: Coxeter,
  nodes: readonly number[],
  phi?: Permutation,
): {
  readonly relative: WeylRelativeGroup;
  readonly generators: readonly Permutation[];
} {
  const J = checkedWord(nodes, W.rank.length, 'A standard parabolic subset'),
    base = new Set(J);
  if (base.size !== J.length) {
    throw new RangeError('A standard parabolic subset cannot contain repeated indices');
  }
  if (phi !== undefined && J.some((s) => !base.has(phi[s]))) {
    throw new RangeError('The parabolic subset must be stable under the based Frobenius');
  }
  const indices = Object.freeze(
      W.cartantype.flatMap(([, frame]) => frame.filter((s) => !base.has(s)).sort((a, b) => a - b)),
    ),
    byNode = new Map<number, Permutation>();
  for (const { index, action, target } of parabolicSteps(W, J)) {
    if (target.some((s) => !base.has(s))) {
      throw new RangeError('The parabolic subset is not distinguished in this Weyl group');
    }
    // Stability implies w_(J+s) normalizes W_J, hence commutes with its longest element.
    byNode.set(index, action);
  }
  const generators = indices.map((s) => byNode.get(s)!),
    group = relativeSystem(W, indices, generators),
    result: WeylRelativeGroup = {
      parent: W,
      parabolicIndices: J,
      relativeIndices: indices,
      group,
      generatorImages: Object.freeze(generators.map((p) => Object.freeze(W.permtoword(p)))),
      toParent(word: Word): Word {
        let action = identityPermutation(W.datum);
        for (const i of checkedWord(word, indices.length, 'A relative word')) {
          action = composePermutation(action, generators[i]);
        }
        return Object.freeze(W.permtoword(action));
      },
      fromParent(word: Word): Word {
        const action = W.wordtoperm(word);
        if (J.some((s) => !base.has(action[s]))) {
          throw new RangeError('The word does not preserve the parabolic simple base');
        }
        return decode(result, generators, action);
      },
      project(word: Word): Word {
        const action = W.wordtoperm(word);
        if (J.some((s) => indices.some((r) => W.roots[action[s]][r] !== 0))) {
          throw new RangeError('The word does not normalize the parabolic subgroup');
        }
        return decode(result, generators, preservePositiveBase(W.datum, J, action));
      },
    };
  return { relative: Object.freeze(result), generators };
}

/** Lift and project words without enumerating the normalizer or its quotient. */
export function relativeGroup(W: Coxeter, nodes: readonly number[]): WeylRelativeGroup {
  return presentation(W, nodes).relative;
}

/** Check the intertwining identity v_i Phi = Phi v_(Phi(i)) on all ambient roots.
 * Only the lift needs the original full lattices and the action on their centre. */
export function relativeCoset(parent: RootDatumCoset, nodes: readonly number[]): WeylRelativeCoset {
  const W = new Coxeter(parent.W.cartan),
    { relative, generators } = presentation(W, nodes, parent.phi),
    indices = relative.relativeIndices,
    diagram = indices.map((s, i) => {
      const j = indices.indexOf(parent.phi[s]);
      if (j < 0 || generators[i].some((r, k) => parent.phi[r] !== generators[j][parent.phi[k]])) {
        throw new Error('The induced action does not intertwine the relative generators');
      }
      return j;
    });
  return Object.freeze({
    ...relative,
    parentCoset: parent,
    coset: spets(relative.group.datum, diagram),
    subcoset(word: Word = []): RootDatumSubcoset {
      return subspets(parent, relative.parabolicIndices, relative.toParent(word));
    },
  });
}
