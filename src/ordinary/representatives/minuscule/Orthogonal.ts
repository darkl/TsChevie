import type { OrdinaryFamily } from '../../index.js';
import type { Field } from '../Field.js';
import { matrices, table, identity, equal } from '../Matrix.js';
import type { Module } from './Module.js';
import { arrows } from './Roots.js';
import { eliminate } from './Eliminate.js';
import { oddVector } from './OddVector.js';
import { vectorPin } from './VectorPin.js';
import { vector } from './Vector.js';
import type { Group, lift } from './Lift.js';
import { factors, marked } from './Local.js';
import { plan } from './DescentPlan.js';
import { frame } from './Frame.js';

/** Write the vector root e_i-e_j in the fork-first frame, where
 * e_{2r-1-i}=-e_i. The fork starts with e_{r-2}+e_{r-1}. */
function root(r: number, i: number, j: number) {
  const c = Array<number>(r).fill(0);
  function plus(k: number, t: number) {
    if (k >= r) {
      c[2 * r - 1 - k] -= t;
    } else {
      c[k] += t;
    }
  }
  plus(i, 1);
  plus(j, -1);
  const u = c.reduce((s, x) => s + x, 0) / 2;
  const v = [u, u - c[r - 1]];
  for (let k = r - 3; k >= 0; k--) {
    v.push(c.slice(0, k + 1).reduce((s, x) => s + x, 0));
  }
  return v;
}

/** Lift the rational D factor and all of its complementary A1
 * cycles. At two the root signs agree. In odd fields the positive
 * radical lifts isomorphically through the Spin covering. */
export function orthogonal(
  m: Module,
  g: Group,
  f: OrdinaryFamily,
  b: Field,
  q: number,
  t: ReturnType<typeof lift>,
) {
  const d = f.domain;
  if (
    marked(g, f) ||
    d.kind !== 'exceptional-centre' ||
    d.embedding === undefined ||
    !/^(A1\+)*D[456]$/.test(d.centralizerType)
  ) {
    return undefined;
  }
  const list = factors(m, g, f);
  const p = plan(
    m,
    d.embedding.twist,
    t.twisted,
    list.flatMap((x) => x.cycle.flat()),
  );
  if (p === undefined) {
    return undefined;
  }
  const { E, H, descend, pin } = frame(m, q, b, p);
  const index = list.findIndex((part) => part.type === 'D');
  const nodes = list[index].cycle[0].slice(),
    r = nodes.length;
  // Align the fork of D4 with the actual arm permutation used in
  // classicalFrames. The action on root groups is the inverse.
  const previous = (i: number) => p.target.indexOf(i);
  if (r === 4 && d.armOrder !== 1) {
    const arms = [nodes[0], nodes[1], nodes[3]];
    const x = arms.find((i) => previous(i) !== i)!;
    nodes[0] = x;
    nodes[1] = previous(x);
    nodes[3] = arms.find((i) => i !== x && i !== nodes[1])!;
  }
  const phi = nodes.map((i) => nodes.indexOf(previous(i)));
  const scales = Array<number>(r).fill(0);
  for (const [i, node] of nodes.entries()) {
    if (scales[i] !== 0) {
      continue;
    }
    const orbit = [node];
    while (p.target[orbit.at(-1)!] !== node) {
      orbit.push(p.target[orbit.at(-1)!]);
    }
    const units = pin(orbit);
    for (const [j, k] of orbit.entries()) {
      scales[nodes.indexOf(k)] = units[j];
    }
  }
  // Parenthesized partitions such as (11,1) are single columns.
  const labels = f.label.split(/,(?![^()]*\))/),
    label = labels[index];
  const two = g.characteristic === 2;
  const build = [oddVector, vector][Number(two)];
  const { vector: U, partition } = build(E, q, phi, d.armOrder, label);
  let pinning;
  if (!two) {
    pinning = vectorPin(m, E, nodes, scales);
  }
  const X = identity(m.weights.length),
    R = arrows(m),
    N = m.datum.N;
  const word: { root: number; parameter: number; negative: boolean }[] = [];
  function apply(k: number, parameter: number) {
    if (k < 0 || (!two && k >= N)) {
      throw new Error('Invalid embedded root');
    }
    const negative = k >= N;
    for (const { high, low, sign } of R[k % N]) {
      let i = high,
        j = low;
      if (negative) {
        [i, j] = [j, i];
      }
      let coefficient = parameter;
      if (sign < 0) {
        coefficient = E.neg(parameter);
      }
      for (const row of X) {
        row[j] = E.add(row[j], E.mul(coefficient, row[i]));
      }
    }
    word.push({ root: k % N, parameter, negative });
  }
  for (const { i, j, parameter } of eliminate(E, U)) {
    const c = root(r, i, j);
    const w = m.K.map((_, l) =>
      nodes.reduce((s, k, h) => s + c[h] * m.datum.roots[k][l], 0),
    ).join();
    const k = m.datum.roots.findIndex((x) => x.join() === w);
    let scalar;
    if (pinning !== undefined) {
      scalar = pinning.parameter(i, j, k, parameter);
    } else {
      scalar = scales.reduce((a, x, h) => E.mul(a, E.pow(x, c[h])), parameter);
    }
    apply(k, scalar);
  }
  pinning?.check(X, U);
  if (labels.length !== list.length) {
    throw new Error('Incorrect D factor count');
  }
  for (const [j, part] of list.entries()) {
    if (j === index) {
      continue;
    }
    if (labels[j] === '2') {
      const orbit = [part.cycle[0][0]];
      while (p.target[orbit.at(-1)!] !== orbit[0]) {
        orbit.push(p.target[orbit.at(-1)!]);
      }
      const parameters = pin(orbit);
      for (const [h, node] of orbit.entries()) {
        apply(node, parameters[h]);
      }
    } else if (labels[j] !== '11') {
      throw new Error('Incorrect complementary A1 label');
    }
  }
  const values = t.turns.map(E.at);
  const semisimple = descend(table(X.length, (i, j) => Number(i === j) * values[i]));
  const unipotent = descend(X);
  let exponent = 1;
  while (exponent < Math.max(...partition) || exponent < 2) {
    exponent *= E.data.characteristic;
  }
  const a = matrices(b),
    unit = identity(X.length);
  if (
    !equal(a.power(unipotent, BigInt(exponent)), unit) ||
    equal(a.power(unipotent, BigInt(exponent / E.data.characteristic)), unit)
  ) {
    throw new Error('Wrong order of the lifted D factor');
  }
  return {
    semisimple,
    unipotent,
    chart: {
      vector: U,
      field: E.data,
      degree: p.degree / (1 + Number(t.twisted)),
      conjugator: H,
      nodes,
      armOrder: d.armOrder,
      word,
      label,
      partition,
    },
  };
}
