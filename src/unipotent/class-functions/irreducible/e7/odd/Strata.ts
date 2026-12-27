import { characteristicPolynomial } from '../../../../../algebra/CharacteristicPolynomial.js';
import type { LaurentPolynomial as Poly } from '../../../../../algebra/LaurentPolynomial.js';
import { multiply, type Matrix } from '../../../../../algebra/Matrix.js';
import { centreAction, centreMarks, smithCentre, type E6Centre } from '../../e6/Centres.js';
import { ambient as W } from '../Reflection.js';
import {
  compose,
  invert,
  key,
  strata,
  transporters,
  type Action,
  type Flat,
  type Return,
} from '../Weyl.js';
import { action } from '../Domains.js';

const axes = [0, 1, 2, 3, 4, 5, 6];
const bits = W.roots.map((_, i) => 1n << BigInt(i % 63));
const residues = [1, 3, 5, 7, 9, 11];
type Counts = readonly Poly[];
interface Pair {
  readonly adjoint: E6Centre;
  readonly cover: E6Centre;
}
function fixed(base: readonly number[], g?: Action): Pair {
  const equations = base.map((i) => W.roots[i]);
  if (g !== undefined) {
    equations.push(...axes.map((i) => W.roots[g[i]].map((v, j) => v - Number(i === j))));
  }
  // Require g to fix the projection, even when it translates a lift by z.
  return {
    adjoint: smithCentre(equations, 7),
    cover: smithCentre(multiply(equations, W.cartan), 7),
  };
}
function containsOpen(frame: Flat, g: Action) {
  const c = fixed(frame.base, g).adjoint;
  const forced = multiply(
    W.roots.slice(0, 63).filter((_, i) => (frame.mask & bits[i]) === 0n),
    c.basis,
  ).filter((r) => r.slice(c.rank).every((x) => x === 0));
  const marks = centreMarks(
    c,
    axes.map((i) => W.roots[i]),
    1,
    12,
  );
  return marks.some((m) => forced.every((r) => m.reduce((s, v, i) => s + v * r[i], 0) % 12 !== 0));
}
function conjugate(p: Action, g: Action) {
  return compose(compose(g, p), invert(g));
}
// Work with entire involution conjugacy classes. In particular, on the
// regular torus test ten Weyl representatives before expanding any orbit.
function candidates(frame: Flat, returns: readonly Return[]) {
  const classes = returns.filter(
    ({ p }) =>
      axes.every((i) => p[p[i]] === i) && axes.some((i) => p[i] !== i) && containsOpen(frame, p),
  );
  if (classes.length === 0) {
    return [];
  }
  let generators: Action[];
  if (frame.base.length === 0) {
    generators = W.generators.map((g) => Uint8Array.from(g));
  } else {
    const unit = Uint8Array.from(W.roots.map((_, i) => i));
    generators = [...transporters(unit, unit, frame.base)];
  }
  return classes.map(({ p }) => {
    const seen = new Set([key(p)]);
    const orbit = [p];
    for (const h of orbit) {
      for (const g of generators) {
        const a = conjugate(h, g);
        const k = key(a);
        if (!seen.has(k)) {
          orbit.push(a);
          seen.add(k);
        }
      }
      if (frame.base.length > 0) {
        break;
      }
    }
    return orbit;
  });
}

function components(r: Return, candidates: readonly Action[][]) {
  const { p, base, denominator } = r;
  const result: { g: Action; conjugates: Action[] }[] = [];
  let rational: Action[] | undefined;
  for (const orbit of candidates) {
    const stable = orbit.filter((g) => axes.every((i) => p[g[i]] === g[p[i]]));
    if (stable.length === 0) {
      continue;
    }
    if (stable.length === orbit.length && base.length === 0 && denominator === 2903040) {
      result.push({ g: stable[0], conjugates: stable });
      continue;
    }
    const seen = new Set<number>();
    for (const g of stable) {
      if (seen.has(key(g))) {
        continue;
      }
      const conjugates = [g];
      seen.add(key(g));
      if (seen.size < stable.length) {
        rational ??= [...transporters(p, p, base)];
        for (const h of rational) {
          const a = conjugate(g, h);
          const k = key(a);
          if (!seen.has(k)) {
            conjugates.push(a);
            seen.add(k);
          }
        }
      }
      result.push({ g, conjugates });
    }
  }
  return result;
}

const orders = new Map<string, Poly>();
function closed(c: E6Centre, p: Action, sc: boolean) {
  const a = centreAction(c, action(p, sc));
  const free = a.slice(c.rank).map((row) => row.slice(c.rank));
  const id = free.join();
  let order = orders.get(id);
  if (order === undefined) {
    order = characteristicPolynomial(free);
    orders.set(id, order);
  }
  const t = order;
  if (c.torsion.length === 0) {
    return residues.map(() => t);
  }
  return residues.map((q) => t.mul(centreMarks(c, a, q, 12).length));
}

// Simultaneously count points in the adjoint and simply connected lattices.
// Only stable larger systems can occur at a fixed point. Cache the result
// after transport back to one base of each geometric root subsystem.
function counter(base: readonly number[]) {
  const centres = new Map<number, Pair>();
  const cache = new Map<number, Map<number, Counts>>();
  return (f: Flat, p: Action, g: Action | undefined, larger: () => Counts[]) => {
    const h = compose(compose(f.to, p), f.from);
    let a: Action | undefined;
    let index = -1;
    if (g !== undefined) {
      a = compose(compose(f.to, g), f.from);
      index = key(a);
    }
    let bucket = cache.get(index);
    if (bucket === undefined) {
      bucket = new Map<number, Counts>();
      cache.set(index, bucket);
    }
    const k = key(h);
    const known = bucket.get(k);
    if (known !== undefined) {
      return known;
    }
    let pair = centres.get(index);
    if (pair === undefined) {
      pair = fixed(base, a);
      centres.set(index, pair);
    }
    const counts = [...closed(pair.adjoint, h, false), ...closed(pair.cover, h, true)];
    for (const above of larger()) {
      for (let j = 0; j < counts.length; j++) {
        counts[j] = counts[j].sub(above[j]);
      }
    }
    bucket.set(k, counts);
    return counts;
  };
}
function open(
  above: readonly Flat[],
  counters: Map<readonly number[], ReturnType<typeof counter>>,
  p: Action,
  g?: Action,
) {
  const entries: { mask: bigint; counts: Counts }[] = [];
  const byLine = Array.from({ length: 63 }, () => [] as typeof entries);
  for (const f of above) {
    if (
      !f.base.every(
        (i) =>
          (bits[p[f.to[i]]] & f.mask) !== 0n &&
          (g === undefined || (bits[g[f.to[i]]] & f.mask) !== 0n),
      )
    ) {
      continue;
    }
    const counts = counters.get(f.base)!(f, p, g, () =>
      (byLine[f.lines[0]] ?? entries)
        .filter((t) => (t.mask & f.mask) === f.mask)
        .map((t) => t.counts),
    );
    const item = { mask: f.mask, counts };
    if (counts.some((c) => !c.isZero) || f === above[above.length - 1]) {
      entries.push(item);
      for (const i of f.lines) {
        byLine[i].push(item);
      }
    }
  }
  return entries[entries.length - 1].counts;
}

/** Disjoint rational strata. The second half of counts is the pullback under the central isogeny. */
export interface OddStratum extends Return {
  readonly counts: Counts;
  readonly smith: Pair;
  readonly excluded: readonly Action[];
  readonly component?: Action;
}
let cache: readonly OddStratum[] | undefined;
/** Split adjoint centres by the common rational stabilizer of the point and chamber. */
export function oddStrata(): readonly OddStratum[] {
  if (cache !== undefined) {
    return cache;
  }
  const frames = strata(true);
  const counters = new Map(frames.map(({ frame: f }) => [f.base, counter(f.base)]));
  const results: OddStratum[] = [];
  for (const { frame, returns, above } of frames) {
    const possible = candidates(frame, returns);
    const smith = fixed(frame.base);
    for (const r of returns) {
      const counts = [...open(above, counters, r.p)];
      const excluded: Action[] = [];
      for (const { g, conjugates } of components(r, possible)) {
        const special = open(above, counters, r.p, g);
        if (special.every((x) => x.isZero)) {
          continue;
        }
        excluded.push(...conjugates);
        results.push({
          ...r,
          counts: special,
          component: g,
          denominator: r.denominator / conjugates.length,
          excluded: [],
          smith: fixed(r.base, g),
        });
        for (const [j, m] of special.entries()) {
          counts[j] = counts[j].sub(m.mul(conjugates.length));
        }
      }
      if (counts.some((x) => !x.isZero)) {
        results.push({ ...r, counts, excluded, smith });
      }
    }
  }
  cache = results;
  return cache;
}
