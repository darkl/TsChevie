import { multiply } from '../../../algebra/Matrix.js';
import type { Word } from '../../../coxeter/Coxeter.js';
import { composePermutation, inversePermutation } from '../../../coxeter/WeylEnumeration.js';
import type { RootDatumCoset } from '../../RootDatumCoset.js';
import type { SemisimpleCentralizer } from '../geometric/SemisimpleCentralizer.js';

export interface ComponentClassIndices {
  readonly componentIndex: number;
  readonly members: readonly number[];
}

export interface ComponentDescent {
  readonly action: readonly number[];
  readonly classes: readonly ComponentClassIndices[];
  readonly fixedOrder: bigint;
}

function compareWords(left: Word, right: Word): number {
  if (left.length !== right.length) {
    return left.length - right.length;
  }

  for (let i = 0; i < left.length; i++) {
    if (left[i] !== right[i]) {
      return left[i] - right[i];
    }
  }

  return 0;
}

/**
 * Compute F on A(s), then A(s)/(F-1)A(s). A semisimple centralizer's component
 * group in a connected reductive group embeds in the algebraic fundamental
 * group, hence is abelian. Its twisted classes are the coboundary cosets.
 * All permutations act on AMBIENT roots, retaining root-free centralizer tori.
 */
export function descendComponents(C: SemisimpleCentralizer, CF: RootDatumCoset): ComponentDescent {
  const W = C.W;
  const components = C.componentRepresentatives;
  const positions = new Map(components.map((a, i) => [a.rootPermutation.join(','), i]));
  const roots = new Map(W.roots.map((root, i) => [root.join(','), i]));
  const forward = multiply(W.roots, CF.F).map((root) => {
    const index = roots.get(root.join(','));

    if (index === undefined) {
      throw new Error('Centralizer Frobenius left the ambient paired root system');
    }

    return index;
  });
  const inverse = inversePermutation(forward);
  const locate = (permutation: readonly number[]): number => {
    const index = positions.get(permutation.join(','));

    if (index === undefined) {
      throw new Error('Frobenius descent left the centralizer component complement');
    }

    return index;
  };

  // CHEVIE Frobenius uses inverse phi on roots: h maps to F*h*F^-1
  // for character-row matrices. The connected positive base is already fixed.
  const action = components.map((a) =>
    locate(composePermutation(composePermutation(forward, a.rootPermutation), inverse)),
  );
  const fixedOrder = BigInt(action.filter((image, i) => image === i).length);
  const coboundaries = new Set(
    components.map((a, i) =>
      locate(
        composePermutation(
          inversePermutation(a.rootPermutation),
          components[action[i]].rootPermutation,
        ),
      ),
    ),
  );

  if (
    new Set(action).size !== components.length ||
    BigInt(coboundaries.size) * fixedOrder !== BigInt(components.length)
  ) {
    throw new Error('The component Frobenius map is not an abelian-group automorphism');
  }

  const ordered = components
    .map((_, i) => i)
    .sort((a, b) => compareWords(components[a].word, components[b].word));
  const seen = new Set<number>();
  const classes: ComponentClassIndices[] = [];

  // Every component occurs in one coset, so only |A| products are needed;
  // no quadratic multiplication table or ambient Weyl enumeration is built.
  for (const a of ordered) {
    if (seen.has(a)) {
      continue;
    }

    const members = [...coboundaries].map((d) =>
      locate(composePermutation(components[a].rootPermutation, components[d].rootPermutation)),
    );
    members.sort((i, j) => compareWords(components[i].word, components[j].word));

    for (const member of members) {
      if (seen.has(member)) {
        throw new Error('Twisted component classes overlap');
      }

      seen.add(member);
    }

    classes.push(Object.freeze({ componentIndex: members[0], members: Object.freeze(members) }));
  }

  return Object.freeze({
    action: Object.freeze(action),
    classes: Object.freeze(classes),
    fixedOrder,
  });
}
