import { smithCentre } from '../e6/Centres.js';
import { compose, invert, type Action } from '../e7/Weyl.js';
import type { EvenE8Domain } from './Domains.js';
import { frobenius } from './Frames.js';
import { ambient } from './Reflection.js';
import { closure, identity, key, normalized, transporters } from './Weyl.js';

const E = [0, 1, 2, 3, 4, 5];
/** G₂ order 1,r,−r,−c,c,−1. A reflection in a perpendicular root fixes the E₆ diagram. */
export function planeType(p: Action): number {
  const trace = ambient.roots[p[6]][6] + ambient.roots[p[7]][7];
  if (trace === 0) {
    return 1 + Number(p[0] !== 0);
  }
  return [5, 4, -1, 3, 0][trace + 2];
}
let group: Action[] | undefined;
/** Chamber normalizer of the inducing E₆, acting on its centre plane. */
export function planes(): readonly Action[] {
  group ??= Array.from(transporters(identity, identity, E));
  return group;
}

interface Geometry {
  readonly A: Action;
  readonly K: readonly number[];
  readonly group: readonly Action[];
}
function geometry(K: number[]): Geometry {
  const smith = smithCentre(
    K.map((i) => ambient.roots[i]),
    8,
  );
  const lines = closure(K).lines;
  const extra = ambient.roots
    .slice(0, 120)
    .findIndex(
      (r, i) =>
        !lines.includes(i) &&
        [6, 7].every((k) => r.reduce((s, x, j) => s + x * smith.basis[j][k], 0) === 0),
    );
  const sat = closure([...K, extra]);
  const A = transporters(identity, identity, E, sat.base).next().value;
  if (A === undefined) {
    throw new Error('Missing E₆ saturation of the three A₂ blocks');
  }
  return { K, A, group: Array.from(transporters(identity, identity, K)) };
}
let blocks: Geometry | undefined, common: Geometry | undefined;
function intersection(record: number) {
  if (record === 8) {
    // Consecutive triples in the positive A₈ chain 111,0,2,3,4,5,6,7.
    return (blocks ??= geometry([0, 3, 4, 6, 7, 111]));
  }
  return (common ??= geometry([0, 2, 4, 5, 7, 118]));
}

interface Position {
  readonly A: Action;
  readonly D: Action;
  readonly internal: number;
}
function calculate(d: EvenE8Domain) {
  const H = d.centralizer,
    F = frobenius(d);
  const { A, K, group } = intersection(d.record);
  if (!K.every((i) => K.includes(F[i]))) {
    throw new Error('The return must preserve the marked intersection');
  }
  const to = invert(A);
  const local = group.filter(
    (g) =>
      H.simpleRootIndices.every((i) => H.rootInclusion.includes(g[i])) &&
      key(normalized(H.simpleRootIndices, g)) === key(identity),
  );
  const onPlane = (g: Action) => normalized(E, compose(compose(A, g), to));
  const subgroup = local.map(onPlane);
  const seen = new Set<string>(),
    answers = new Map<string, Position[]>();
  for (const g of planes()) {
    if (seen.has(key(g))) {
      continue;
    }
    for (const h of subgroup) {
      seen.add(key(compose(g, h)));
    }
    const B = compose(g, A),
      C = invert(B);
    for (const h of local) {
      const R = compose(h, F);
      // Keeping only the normalized action here loses the W(E₆) correction
      // in b′φ_L. It acts on the noncentral point in the inducing Levi.
      const D = compose(compose(B, R), C);
      const id = key(normalized(E, D));
      const list = answers.get(id) ?? [];
      let internal = 1;
      if (d.record === 17) {
        internal = (-1) ** Number(R[1] >= 120);
      }
      if (d.record === 22) {
        internal = ambient.roots[R[3]][3];
      }
      list.push({ D, A: B, internal });
      answers.set(id, list);
    }
  }
  return answers;
}
const cache = new WeakMap<EvenE8Domain, Map<string, Position[]>>();
/** Fixed placements and actual torus corrections for a returning E₆ source. */
export function cubicPositions(d: EvenE8Domain, D: Action): readonly Position[] {
  let results = cache.get(d);
  if (results === undefined) {
    results = calculate(d);
    cache.set(d, results);
  }
  return results.get(key(D)) ?? [];
}
