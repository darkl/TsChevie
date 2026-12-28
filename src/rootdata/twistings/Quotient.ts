import type { Coxeter, Permutation, Word } from '../../coxeter/Coxeter.js';
import { composePermutation, inversePermutation } from '../../coxeter/WeylEnumeration.js';
import {
  identityAction,
  type NormalizerWork,
} from '../../hecke/weyl/normalizers/PermutationWork.js';

export interface RelativeTwistedClass {
  readonly word: Word;
  readonly classSize: bigint;
  readonly centralizer: bigint;
}
export interface RelativeTwistedClasses {
  readonly classes: readonly RelativeTwistedClass[];
  /** Input must be the positive-base w-part of a member of C t Phi. */
  readonly classOf: (wordPart: Permutation) => bigint;
  readonly elements: number;
}
function shortlex(a: Word, b: Word): number {
  if (a.length !== b.length) {
    return a.length - b.length;
  }
  for (const [i, s] of a.entries()) {
    if (s !== b[i]) {
      return s - b[i];
    }
  }
  return 0;
}
/** List C only after checking its independently certified order. */
export function relativeTwistedClasses(
  W: Coxeter,
  generators: readonly Word[],
  order: bigint,
  t: Permutation,
  phi: Permutation,
  maximumElements: bigint,
  work: NormalizerWork,
): RelativeTwistedClasses {
  if (order > maximumElements || order > 0xffff_ffffn) {
    throw new RangeError('Rational twistings exceeds maximumQuotientElements or the array limit');
  }
  const actions = generators.map((w) => W.wordtoperm(w)),
    elements: Permutation[] = [identityAction(W)],
    positions = new Map<string, number>([[elements[0].join(','), 0]]);
  for (const p of elements) {
    for (const g of actions) {
      const next = work.compose(p, g),
        key = next.join(',');
      if (!positions.has(key)) {
        if (BigInt(elements.length) >= order) {
          throw new Error('The based complement exceeds its certified normalizer order');
        }
        positions.set(key, elements.length);
        elements.push(next);
      }
    }
  }
  if (BigInt(elements.length) !== order) {
    throw new Error('Based normalizer generators fail to generate the certified quotient');
  }
  const alpha = work.compose(t, phi),
    inverseAlpha = work.inverse(alpha),
    conjugations = actions.map((h) => ({
      inverse: work.inverse(h),
      transported: work.compose(work.compose(alpha, h), inverseAlpha),
    })),
    seen = new Map<number, number>(),
    classes: RelativeTwistedClass[] = [];
  for (let start = 0; start < elements.length; start++) {
    if (seen.has(start)) {
      continue;
    }
    const orbit = [start],
      id = classes.length;
    seen.set(start, id);
    let representative: Word | undefined;
    for (const i of orbit) {
      const word = W.permtoword(work.compose(elements[i], t));
      if (representative === undefined || shortlex(word, representative) < 0) {
        representative = word;
      }
      for (const action of conjugations) {
        const p = work.compose(work.compose(action.inverse, elements[i]), action.transported),
          next = positions.get(p.join(','));
        if (next === undefined) {
          throw new Error('Twisted quotient conjugation left the based complement');
        }
        if (!seen.has(next)) {
          seen.set(next, id);
          orbit.push(next);
        } else if (seen.get(next) !== id) {
          throw new Error('Twisted quotient orbits overlap');
        }
      }
    }
    if (representative === undefined || order % BigInt(orbit.length) !== 0n) {
      throw new Error('A twisted quotient class has invalid orbit-stabilizer data');
    }
    classes.push(
      Object.freeze({
        word: Object.freeze([...representative]),
        classSize: BigInt(orbit.length),
        centralizer: order / BigInt(orbit.length),
      }),
    );
  }
  const sorted = classes.map((c, i) => ({ c, i })).sort((a, b) => shortlex(a.c.word, b.c.word)),
    reindex = new Map(sorted.map((p, i) => [p.i, BigInt(i)])),
    inverseT = inversePermutation(t);
  return {
    classes: Object.freeze(sorted.map((p) => p.c)),
    elements: elements.length,
    classOf: (wordPart: Permutation): bigint => {
      const index = positions.get(composePermutation(wordPart, inverseT).join(','));
      if (index !== undefined) {
        const id = seen.get(index);
        if (id !== undefined) {
          const result = reindex.get(id);
          if (result !== undefined) {
            return result;
          }
        }
      }
      throw new RangeError('The normalized action is outside the based twisting coset');
    },
  };
}
