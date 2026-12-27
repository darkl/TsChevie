import { reflectionWord } from '../../../../rootdata/semisimple/geometric/SemisimpleWeyl.js';
import { compose, invert, type Action } from '../e7/Weyl.js';
import { ambient as W, permutation } from './Reflection.js';

const indices = W.roots.map((_, i) => i);
export const identity: Action = Uint8Array.from(indices);
const simple = indices.slice(0, 8);
const byRoot = new Map(W.roots.map((a, i) => [a.join(), i]));
const weights = W.roots.map((a) =>
  simple.map((i) => a.reduce((s, n, j) => s + n * W.cartan[i][j], 0)),
);
/** Inner products of the 240 roots in the simply laced metric. */
export const gram = weights.map((w) =>
  Int8Array.from(W.roots, (a) => a.reduce((s, n, i) => s + n * w[i], 0)),
);
const sums = W.roots.map((a, i) =>
  Uint8Array.from(W.roots, (b, j) => {
    if (gram[i][j] !== -1) {
      return 255;
    }
    return byRoot.get(a.map((x, k) => x + b[k]).join())!;
  }),
);
const decomposition = indices.slice(0, 120).map((i) => {
  if (i < 8) {
    return [i, i];
  }
  const j = simple.find((k) => gram[i][k] === 1)!;
  return [j, sums[i][120 + j]];
});
const reflections = new Map<number, Action>();
/** Ambient root reflection, including non-simple roots in an affine base. */
export function reflect(i: number): Action {
  let p = reflections.get(i);
  if (p === undefined) {
    p = permutation(reflectionWord(W, i));
    reflections.set(i, p);
  }
  return p;
}
/** Integral return on columns of simple-root evaluations. */
export function action(p: Action): readonly (readonly number[])[] {
  return Object.freeze(simple.map((i) => W.roots[p[i]]));
}
/** Eight root images determine a Weyl element. */
export function key(p: Action): string {
  return String.fromCharCode(p[0], p[1], p[2], p[3], p[4], p[5], p[6], p[7]);
}

function extend(a: Action) {
  const p = new Uint8Array(240);
  p.set(a);
  for (let i = 8; i < 120; i++) {
    const [j, k] = decomposition[i];
    p[i] = sums[p[j]][p[k]];
  }
  for (let i = 0; i < 120; i++) {
    p[i + 120] = (p[i] + 120) % 240;
  }
  return p;
}
function orbit(p: Action, i: number) {
  const result = [i];
  for (let j = p[i]; j !== i; j = p[j]) {
    result.push(j);
  }
  return result;
}

/** Enumerate DA=AS by extending Gram-preserving images of a root basis.
 * The E₈ diagram has no symmetries, so each isometry lies in W. A chamber
 * constraint sends the first embedded base to the second. */
export function* transporters(
  D: Action,
  S: Action,
  base: readonly number[] = [],
  target: readonly number[] = base,
  positive: readonly number[] = [],
): Generator<Action, void, void> {
  const left = simple.map((i) => orbit(D, i));
  const right = indices.map((i) => orbit(S, i));
  const choices = simple.map((i) => (base.includes(i) ? target : indices));
  const candidates = simple.map((i) =>
    choices[i].filter(
      (j) =>
        (!positive.includes(i) || j < 120) &&
        left[i].length === right[j].length &&
        left[i].every((k, r) => gram[i][k] === gram[j][right[j][r]]),
    ),
  );
  const order: number[] = [];
  while (order.length < 8) {
    const score = (i: number) =>
      candidates[i].length / (1 + order.filter((j) => gram[i][j] !== 0).length);
    order.push(simple.filter((i) => !order.includes(i)).sort((a, b) => score(a) - score(b))[0]);
  }
  const a = new Uint8Array(8);
  const extra = base.filter((i) => i >= 8);
  const restrictions = positive.filter((i) => i >= 8);
  function* search(depth: number): Generator<Action, void, void> {
    if (depth === 8) {
      const p = extend(a);
      if (extra.every((i) => target.includes(p[i])) && restrictions.every((i) => p[i] < 120)) {
        yield p;
      }
      return;
    }
    const i = order[depth];
    next: for (const x of candidates[i]) {
      for (let t = 0; t < depth; t++) {
        const j = order[t],
          l = left[j],
          r = right[a[j]];
        for (let k = 0; k < l.length; k++) {
          if (gram[i][l[k]] !== gram[x][r[k]]) {
            continue next;
          }
        }
      }
      a[i] = x;
      yield* search(depth + 1);
    }
  }
  yield* search(0);
}

/** Recover the positive simple system of a reflection subgroup. */
export function closure(base: readonly number[]): { base: number[]; lines: number[] } {
  const lines = [...new Set(base)],
    seen = new Set(lines);
  const generators = base.map(reflect);
  for (const i of lines) {
    for (const s of generators) {
      const j = s[i] % 120;
      if (!seen.has(j)) {
        lines.push(j);
        seen.add(j);
      }
    }
  }
  const roots = lines.filter(
    (i) =>
      !lines.some((j) => gram[i][j] === 1 && sums[i][j + 120] < 120 && seen.has(sums[i][j + 120])),
  );
  return { base: roots.sort((a, b) => a - b), lines };
}

/** Conjugate to a positive return of the chosen frame. */
export function normalized(base: readonly number[], p: Action): Action {
  for (;;) {
    const j = base.find((i) => p[i] >= 120);
    if (j === undefined) {
      return p;
    }
    p = compose(reflect(j), p);
  }
}

/** Generators of a finite group already given as a list of permutations. */
export function generators(group: readonly Action[]): Action[] {
  const generated = [identity],
    used = new Set([key(identity)]),
    result: Action[] = [];
  for (const g of group) {
    if (used.has(key(g))) {
      continue;
    }
    result.push(g);
    for (const h of generated) {
      for (const s of result) {
        const x = compose(h, s),
          k = key(x);
        if (!used.has(k)) {
          used.add(k);
          generated.push(x);
        }
      }
    }
    if (used.size === group.length) {
      break;
    }
  }
  return result;
}

/** Orbits of chamber returns under the normalizer complement. */
export function conjugacy(base: readonly number[]) {
  const group = Array.from(transporters(identity, identity, base));
  const ops = generators(group).map((g) => ({ g, h: invert(g) }));
  const classes = new Map<string, number>(),
    reps: { p: Action; denominator: number }[] = [];
  for (const p of group) {
    if (classes.has(key(p))) {
      continue;
    }
    const queue = [p];
    classes.set(key(p), reps.length);
    for (const x of queue) {
      for (const { g, h } of ops) {
        const y = compose(compose(g, x), h),
          id = key(y);
        if (!classes.has(id)) {
          queue.push(y);
          classes.set(id, reps.length);
        }
      }
    }
    reps.push({ p, denominator: group.length / queue.length });
  }
  return { reps, index: (p: Action) => classes.get(key(p))! };
}
