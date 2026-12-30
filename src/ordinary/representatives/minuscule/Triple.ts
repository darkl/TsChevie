import type { OrdinaryFamily } from '../../index.js';
import type { Field } from '../Field.js';
import type { Matrix } from '../Matrix.js';
import type { Module } from './Module.js';
import type { Group, lift } from './Lift.js';
import { arrows } from './Roots.js';
import { conjugation } from './CubicMark.js';
import type { frame } from './Frame.js';
import type { factors } from './Local.js';

/** The active triples in the catalog use local simple-root indices. */
export function tripleMark(g: Group, f: OrdinaryFamily) {
  if (
    g.kind !== 'e7' ||
    g.characteristic === 2 ||
    (g.isogeny !== 'simple' && g.isogeny !== 'simply-connected')
  ) {
    return undefined;
  }
  const c = f.marks.find((t) => t.kind === 'e7-column');
  if (
    !c?.reference.split ||
    c.reference.triples.length === 0 ||
    c.reference.coxeter !== undefined
  ) {
    return undefined;
  }
  const d = f.domain;
  if (d.kind !== 'exceptional-centre' || d.embedding === undefined) {
    throw new Error('Missing triple embedding');
  }
  const { roots } = d.embedding;
  return {
    sets: c.reference.triples.map((is) => is.map((i) => roots[i])),
    want: 1 - 2 * c.lift,
    relative: c.reference.tripleComparison,
  };
}

/** Read the arrow on the extremal pair of the 2⊗2⊗2 summand.
 * The rank-one product of the three simple operators survives
 * even in characteristic three. Include the ambient pairing. */
function edge(m: Module, nodes: readonly number[]) {
  const R = arrows(m);
  const low = m.weights.findIndex((w) =>
    nodes.every((r) => m.datum.roots[r].reduce((s, x, i) => s + x * w[i], 0) === -1),
  );
  if (low < 0) {
    throw new Error('No minuscule line below the active triple');
  }
  let c = m.signs[low],
    k = low;
  for (const r of nodes) {
    const e = R[r].find((a) => a.low === k);
    if (e === undefined) {
      throw new Error('Missing minuscule triple arrow');
    }
    k = e.high;
    c *= e.sign;
  }
  if (k !== m.opposite[low]) {
    throw new Error('Triple half-sum is not a weight');
  }
  return { low, c };
}

/** Normalize the rational lowest vector by its first nonzero entry.
 * Pairing with the product of the three simple operators contributes
 * the inverse square of that entry. Compare with the pinned seed. */
export function tripleSign(
  m: Module,
  E: Field,
  H: Matrix,
  q: number,
  nodes: readonly number[],
  scales: ReadonlyMap<number, number>,
) {
  const { low, c } = edge(m, nodes);
  const h = H.find((row) => row[low] !== 0)![low];
  let v = E.inverse(E.mul(h, h));
  if (c !== edge(m, [1, 4, 6]).c) {
    v = E.neg(v);
  }
  for (const r of nodes) {
    v = E.mul(v, scales.get(r)!);
  }
  if (v === 0 || E.pow(v, q) !== v) {
    throw new Error('Nonrational 3A1 seed');
  }
  if (E.pow(v, (q - 1) / 2) === 1) {
    return 1;
  }
  return -1;
}

/** A torus with central Lang defect -1 changes both lifts at once,
 * preserving the semisimple point and the saturated D4 sign. */
export function orientTriples(
  m: Module,
  q: number,
  t: ReturnType<typeof lift>,
  target: readonly number[],
  transport: ReturnType<typeof frame>,
  mark: NonNullable<ReturnType<typeof tripleMark>>,
  parts: ReturnType<typeof factors>,
  names: string[],
  scales: Map<number, number>,
  adjustment?: (nodes: number[]) => number,
) {
  const { E, H } = transport;
  function read() {
    return mark.sets.map((nodes) => {
      let comparison = adjustment?.(nodes) ?? 1;
      for (const [i, { cycle, reversed }] of parts.entries()) {
        if (reversed && nodes.includes(cycle[0][0]) && names[i] === '42') {
          comparison = -comparison;
        }
      }
      return { nodes, sign: tripleSign(m, E, H, q, nodes, scales), comparison };
    });
  }
  let data = read();
  function value(i: number) {
    return data[i].sign * data[i].comparison;
  }
  if (value(0) !== mark.want) {
    const move = conjugation(m, t, E, q, target, { determinant: 0, translation: 1 });
    for (const [r, v] of scales) {
      scales.set(r, E.mul(v, move(r)));
    }
    data = read();
  }
  if (value(0) !== mark.want || (data.length === 2 && value(0) * value(1) !== mark.relative)) {
    throw new Error('Incompatible E7 inducing signs');
  }
  return data;
}
