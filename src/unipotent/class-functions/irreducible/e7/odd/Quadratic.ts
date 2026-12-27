import { CyclotomicHalfPolynomial as Value } from '../../../../../algebra/CyclotomicHalfPolynomial.js';
import { reflectionWord } from '../../../../../rootdata/semisimple/geometric/SemisimpleWeyl.js';
import { action, frobenius } from '../Domains.js';
import { lines, relativeGroup } from '../Placements.js';
import { ambient as W, permutation } from '../Reflection.js';
import { signedSources } from '../Signed.js';
import type { Contribution, ParentRow } from '../Tori.js';
import { compose, invert, key, type Action } from '../Weyl.js';
import type { OddE7Column } from './Columns.js';
import type { OddE7Domain } from './Domains.js';
import { quartet, neighbors, quadraticSystem } from './QuadraticGreen.js';

// The three root lines perpendicular to a D₄ frame determine its
// saturation. On their oriented roots the kernel in the normalizer is
// precisely W(D₄). Keep a single transporter per unordered triple.
function stamp(p: Action) {
  return lines
    .map((i) => p[i] % 63)
    .sort((a, b) => a - b)
    .join();
}
function closures() {
  const unit = Uint8Array.from(W.roots.map((_, i) => i));
  const orbit = new Map<string, Action>([[stamp(unit), unit]]);
  const generators = W.generators.map((g) => Uint8Array.from(g));
  for (const a of orbit.values()) {
    for (const g of generators) {
      const b = compose(a, g);
      const k = stamp(b);
      if (!orbit.has(k)) {
        orbit.set(k, b);
      }
    }
  }
  return orbit;
}
let maps: ReturnType<typeof closures> | undefined;
function transporter(indices: readonly number[]) {
  const roots = indices.map((i) => W.roots[i]);
  const perpendicular = W.coroots
    .slice(0, 63)
    .flatMap((h, i) =>
      roots.every((r) => h.reduce((s, n, j) => s + n * r[j], 0) === 0) ? [i] : [],
    );
  maps ??= closures();
  const result = maps.get(perpendicular.join());
  if (result === undefined) {
    throw new Error('The orthogonal quartet has no D₄ saturation');
  }
  return result;
}

interface Position {
  readonly A: Action;
  readonly word: readonly number[];
}

// The simple generator for j is the opposition on K+j followed by
// opposition on K. Only a commuting root or the middle of A3 occurs.
/** Relative word and its rational action for either one of the two quadratic inducing systems. */
export function relativeCoset(
  d: OddE7Domain,
  K: readonly number[],
): readonly { readonly p: Action; readonly word: readonly number[]; readonly returning: Action }[] {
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
    const p = permutation(word.flatMap((i) => reflectionWord(W, simple[i])));
    return [{ j, p: Uint8Array.from(p) }];
  });
  const unit = Uint8Array.from(permutation([]));
  const group = new Map<number, { p: Action; word: number[] }>([
    [key(unit), { p: unit, word: [] }],
  ]);
  for (const { p, word } of group.values()) {
    for (const g of generators) {
      const a = compose(p, g.p);
      if (!group.has(key(a))) {
        group.set(key(a), { p: a, word: [...word, g.j] });
      }
    }
  }
  const F = frobenius(d);
  return Array.from(group.values(), ({ p, word }) => ({ p, word, returning: compose(p, F) }));
}

function orientation(A: Action) {
  return lines.reduce((n, i) => 126 * n + A[i], 0);
}

// The kernel of the action on the oriented perpendicular triple in
// W_H is W_K. Thus the relative group acts freely, including on the
// two non-Levi D targets. Keep one representative for each orbit.
function positions(d: OddE7Domain) {
  const K = quartet(d)!;
  const a = transporter(K.map((i) => d.centralizer.simpleRootIndices[i]));
  const group = relativeCoset(d, K);
  const seen = new Set<number>();
  const result = new Map<number, Position[]>();
  const frames = relativeGroup().map((n) => compose(n, a));
  for (const A of frames) {
    if (seen.has(orientation(A))) {
      continue;
    }
    const inverse = invert(A);
    for (const { p, word, returning } of group) {
      seen.add(orientation(compose(A, p)));
      const D = orientation(compose(compose(A, returning), inverse));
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

const cache = new WeakMap<OddE7Domain, ReturnType<typeof positions>>();
/** Induce the transported regular product, including the character of the full central line. */
export function* quadratic(
  r: ParentRow,
  c: OddE7Column,
  sign: number,
): Generator<Contribution, void, void> {
  if (c.quadratic === undefined) {
    return;
  }
  const b = new Value([c.quadratic], 2);
  let target = cache.get(c.domain);
  if (target === undefined) {
    target = positions(c.domain);
    cache.set(c.domain, target);
  }
  const system = quadraticSystem(c.domain, c.columns)!;
  for (const { D, weight } of signedSources(r, sign)) {
    const linear = action(D, false);
    for (const { A, word } of target.get(orientation(D)) ?? []) {
      const green = system(word);
      const coefficient = green.mul(b).scale(weight);
      if (r.domain.type === 'E7') {
        yield { coefficient };
      } else {
        yield { coefficient, D: linear, A: action(A, false) };
      }
    }
  }
}
