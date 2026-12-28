import type { Coxeter, Permutation, Word } from '../../coxeter/Coxeter.js';
import { coxeterRootComponents } from '../../coxeter/RootComponents.js';
import { composePermutation, inversePermutation } from '../../coxeter/WeylEnumeration.js';
import { checkedWord } from '../../coxeter/Words.js';
import { parabolicArrows } from '../../hecke/weyl/normalizers/Parabolic.js';
import { subsystemArrows } from '../../hecke/weyl/normalizers/SubsystemOrbit.js';
import {
  identityAction,
  type NormalizerWork,
} from '../../hecke/weyl/normalizers/PermutationWork.js';
import type { WeylStandardParabolic } from '../../hecke/weyl/normalizers/Types.js';
import type { RootDatumCoset } from '../RootDatumCoset.js';
import { preservePositiveBase } from '../semisimple/geometric/SemisimpleWeyl.js';

function same(left: readonly number[], right: readonly number[]): boolean {
  return left.length === right.length && left.every((r, i) => r === right[i]);
}
function parabolicTransport(
  W: Coxeter,
  from: readonly number[],
  to: readonly number[],
  work: NormalizerWork,
): Permutation | undefined {
  if (same(from, to)) {
    return identityAction(W);
  }
  for (const { target } of parabolicArrows(W, from, work)) {
    if (same(target.simple, to)) {
      return target.transporter;
    }
  }
  return undefined;
}
function rootSetTransport(
  W: Coxeter,
  from: readonly number[],
  to: readonly number[],
  work: NormalizerWork,
): Permutation | undefined {
  if (from.length !== to.length) {
    return undefined;
  }
  if (same(from, to)) {
    return identityAction(W);
  }
  for (const { target } of subsystemArrows(W, from, work)) {
    if (same(target.roots, to)) {
      return target.transporter;
    }
  }
  return undefined;
}
/** Componentwise transport, with no Cartesian orbit even if F permutes factors. */
function componentTransport(
  W: Coxeter,
  from: readonly number[],
  to: readonly number[],
  parabolic: boolean,
  work: NormalizerWork,
): Permutation | undefined {
  const source = new Set(from),
    target = new Set(to),
    word: number[] = [];
  for (const { group, frame, rootImages } of coxeterRootComponents(W)) {
    const localFrom = rootImages.flatMap((r, i) => (source.has(r) ? [i] : [])),
      localTo = rootImages.flatMap((r, i) => (target.has(r) ? [i] : []));
    work.take(2 * rootImages.length);
    let p: Permutation | undefined;
    if (parabolic) {
      p = parabolicTransport(group, localFrom, localTo, work);
    } else {
      p = rootSetTransport(group, localFrom, localTo, work);
    }
    if (p === undefined) {
      return undefined;
    }
    word.push(...group.permtoword(p).map((s) => frame[s]));
  }
  return W.wordtoperm(word);
}
/** Find t with R^(t Phi)=R, then remove H-left descents to preserve its base.
 * Standard parabolics use Howlett arrows. Other subsystems use exact root-set
 * transporters. Equality of abstract types is never substituted for conjugacy. */
export function basedTransporter(
  W: Coxeter,
  parent: RootDatumCoset,
  roots: readonly number[],
  base: readonly number[],
  standard: WeylStandardParabolic | undefined,
  supplied: Word | undefined,
  work: NormalizerWork,
): Permutation | undefined {
  const inversePhi = work.inverse(parent.phi);
  let t: Permutation | undefined;
  if (supplied !== undefined) {
    t = W.wordtoperm(checkedWord(supplied, W.rank.length, 'Twisting transporter'));
  } else if (standard !== undefined) {
    const from = [...standard.simpleRootIndices].sort((a, b) => a - b),
      to = from.map((s) => inversePhi[s]).sort((a, b) => a - b),
      d = componentTransport(W, from, to, true, work);
    if (d !== undefined) {
      const p = W.wordtoperm(standard.transporter),
        q = work.compose(work.compose(parent.phi, p), inversePhi);
      t = work.compose(work.compose(p, d), work.inverse(q));
    }
  } else {
    const target = roots.map((r) => inversePhi[r]).sort((a, b) => a - b);
    t = componentTransport(
      W,
      [...roots].sort((a, b) => a - b),
      target,
      false,
      work,
    );
  }
  if (t === undefined) {
    return undefined;
  }
  const alpha = work.compose(t, parent.phi),
    included = new Set(roots);
  if (!roots.every((r) => included.has(alpha[r]))) {
    throw new RangeError('Twisting transporter must make wF normalize the selected subsystem');
  }
  const positive = preservePositiveBase(W.datum, base, alpha),
    result = work.compose(positive, inversePhi);
  if (!base.every((r) => base.includes(positive[r]))) {
    throw new Error('A normalized twisting transporter lost its positive simple base');
  }
  return result;
}
