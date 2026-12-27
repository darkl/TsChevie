import { reflectionWord } from '../../../../../rootdata/semisimple/geometric/SemisimpleWeyl.js';
import { frobenius } from '../Domains.js';
import { ambient as W, permutation } from '../Reflection.js';
import { compose, invert, key, type Action } from '../Weyl.js';
import type { OddE7Domain } from './Domains.js';
import { neighbors } from './QuadraticGreen.js';

/** Positive root indices in the orthogonal complement of the selected rows. */
export function perpendicularRoots(indices: readonly number[]): readonly number[] {
  const roots = indices.map((i) => W.roots[i]);
  return W.coroots.slice(0, 63).flatMap((h, i) => {
    if (roots.every((r) => h.reduce((s, n, j) => s + n * r[j], 0) === 0)) {
      return [i];
    }
    return [];
  });
}

function stamp(indices: readonly number[]) {
  return indices
    .map((i) => i % 63)
    .sort((a, b) => a - b)
    .join();
}

/** Transport an unordered root frame in E₇, choosing the prescribed chamber
 * after each reflection. Representatives retain their action on the centre. */
export function frameTransport(
  base: readonly number[],
  normalize: (a: Action) => Action = (a) => a,
): (indices: readonly number[]) => Action {
  const orbit = new Map<string, Action>();
  return (indices) => {
    if (orbit.size === 0) {
      orbit.set(stamp(base), Uint8Array.from(permutation([])));
      const simple = W.generators.map((s) => Uint8Array.from(s));
      for (const a of orbit.values()) {
        for (const s of simple) {
          const k = stamp(base.map((i) => s[a[i]]));
          if (!orbit.has(k)) {
            orbit.set(k, normalize(compose(a, s)));
          }
        }
      }
    }
    const result = orbit.get(stamp(indices));
    if (result === undefined) {
      throw new Error('The selected roots lie outside the inducing frame orbit');
    }
    return result;
  };
}

interface Position {
  readonly A: Action;
  readonly word: readonly number[];
}

// The simple generator for j is the opposition on K+j followed by
// opposition on K. Only a commuting root or the middle of A3 occurs.
function relativeCoset(
  d: OddE7Domain,
  K: readonly number[],
): readonly { readonly p: Action; readonly word: readonly number[]; readonly returning: Action }[] {
  return matchingReturns(
    d,
    K,
    frobenius(d),
    (word) =>
      Uint8Array.from(
        permutation(word.flatMap((i) => reflectionWord(W, d.centralizer.simpleRootIndices[i]))),
      ),
    key,
  );
}

/** Relative reflection words for a quadratic matching in a returned Levi. */
export function matchingReturns(
  d: Pick<OddE7Domain, 'centralizer' | 'armOrder'>,
  K: readonly number[],
  F: Action,
  make: (word: readonly number[]) => Action,
  identify: (p: Action) => number | string,
) {
  const simple = d.centralizer.simpleRootIndices;
  const generators = simple.flatMap((_, j) => {
    if (K.includes(j)) {
      return [];
    }
    const active = neighbors(d, K, j);
    const word = [j, ...active];
    if (active.length !== 0) {
      word.push(j);
    }
    return [{ j, p: make(word) }];
  });
  const unit = make([]);
  const group = new Map<number | string, { p: Action; word: number[] }>([
    [identify(unit), { p: unit, word: [] }],
  ]);
  for (const { p, word } of group.values()) {
    for (const g of generators) {
      const a = compose(p, g.p);
      if (!group.has(identify(a))) {
        group.set(identify(a), { p: a, word: [...word, g.j] });
      }
    }
  }
  return Array.from(group.values(), ({ p, word }) => ({ p, word, returning: compose(p, F) }));
}

/** Fixed double cosets indexed by the transported Frobenius action.
 * Quotient by the target reflections in the same faithful coordinates
 * that distinguish the inducing returns. */
export function fixedPositions(
  d: OddE7Domain,
  nodes: readonly number[],
  transporter: Action,
  normalizer: readonly Action[],
  identify: (a: Action) => number,
): ReadonlyMap<number, readonly Position[]> {
  const group = relativeCoset(d, nodes);
  const seen = new Set<number>();
  const result = new Map<number, Position[]>();
  for (const n of normalizer) {
    const A = compose(n, transporter);
    if (seen.has(identify(A))) {
      continue;
    }
    const inverse = invert(A);
    for (const { p, returning, word } of group) {
      seen.add(identify(compose(A, p)));
      const D = identify(compose(compose(A, returning), inverse));
      let entries = result.get(D);
      if (entries === undefined) {
        entries = [];
        result.set(D, entries);
      }
      entries.push({ A, word });
    }
  }
  return result;
}
