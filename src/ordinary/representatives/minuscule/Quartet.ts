import type { OrdinaryFamily } from '../../index.js';
import type { Field } from '../Field.js';
import { identity, matrices, table } from '../Matrix.js';
import { twoPrimary } from '../f4/Cubic.js';
import type { Group } from './Lift.js';
import type { Module } from './Module.js';
import { arrows } from './Roots.js';
import type { factors } from './Local.js';
import type { frame } from './Frame.js';

type Factors = ReturnType<typeof factors>;

/** The two possible classes differ by the diagonal of an active
 * factor. A split fibre of a derived E7 also needs a triple comparison. */
export function quadraticMark(g: Group, f: OrdinaryFamily) {
  if (g.characteristic === 2) {
    return undefined;
  }
  for (const t of f.marks) {
    if (t.kind === 'e6-column' && t.involution !== undefined) {
      return t.involution.sign;
    }
    if (
      t.kind === 'e7-column' &&
      t.reference.coxeter === undefined &&
      (!t.reference.split ||
        t.reference.triples.length > 0 ||
        g.isogeny === 'adjoint' ||
        g.isogeny === 'regular')
    ) {
      return t.reference.quadratic;
    }
  }
  return undefined;
}

/** A matching is saturated by its half-sum root. The finite diagrams
 * have rank at most seven. Work in the ambient root lattice. */
export function matching(m: Module, all: number[]) {
  const { roots } = m.datum;
  for (let mask = 0; mask < 1 << all.length; mask++) {
    const nodes = all.filter((_, i) => (mask & (1 << i)) !== 0);
    if (nodes.length !== 4) {
      continue;
    }
    const half = m.K.map((_, i) => nodes.reduce((s, j) => s + roots[j][i], 0) / 2);
    const theta = roots.findIndex((r) => r.every((v, j) => v === half[j]));
    // Distinct simple roots have nonpositive pairings. The half-sum
    // has squared length two exactly when all six pairings vanish.
    if (theta >= 0) {
      return { nodes, theta };
    }
  }
  throw new Error('No saturated D4 matching');
}

/** Transport X_theta to X_{-theta} by the four commuting simple
 * Weyl lifts. In the vector basis e1±e2,e3±e4 the coefficient
 * is −1. This calculation retains every change of Chevalley sign. */
function opposition(m: Module, nodes: number[], theta: number) {
  const R = arrows(m);
  function move(i: number) {
    let c = 1;
    for (const r of nodes) {
      const e = R[r].find((v) => v.low === i || v.high === i);
      if (e !== undefined) {
        if (i === e.high) {
          i = e.low;
          c *= e.sign;
        } else {
          i = e.high;
          c *= -e.sign;
        }
      }
    }
    return { i, c };
  }
  const { high, low, sign } = R[theta][0];
  const x = move(high),
    y = move(low);
  const e = R[theta].find((a) => a.low === x.i && a.high === y.i);
  if (e === undefined) {
    throw new Error('Incorrect D4 opposition');
  }
  return sign * e.sign * x.c * y.c;
}

/** For a unitary even partition, pair the two-dimensional layers
 * symmetrically. Use a Cayley transform with linear term one. */
export function unitaryPairs(E: Field, parts: number[]) {
  const n = parts.reduce((s, d) => s + d, 0),
    a = matrices(E);
  const N = table(n, () => 0);
  for (let i = 0; i + 1 < n; i += 2) {
    N[i][i + 1] = 1;
  }
  const name = parts.join('');
  if (parts.length === 1) {
    for (let i = 1; i < n - 1; i += 2) {
      N[i][i + 1] = 1;
    }
  } else if (name === '42' || name === '422') {
    N[1][n - 2] = 1;
  } else if (name === '44' || name === '62') {
    N[1][2] = 1;
    N[5][6] = 1;
    if (name === '62') {
      N[1][4] = 1;
      N[3][6] = 1;
    }
  } else if (!parts.every((d) => d === 2)) {
    throw new Error('Unsupported unitary matching');
  }
  const I = identity(n),
    half = E.inverse(2);
  const P = table(n, (i, j) => E.add(I[i][j], E.mul(half, N[i][j])));
  const M = table(n, (i, j) => E.add(I[i][j], E.neg(E.mul(half, N[i][j]))));
  return a.times(P, a.solve(M).inverse);
}

/** Recover the sign on the four regular projections from the
 * half-sum root. A nonsquare on one orbit reverses it. */
export function quartet(
  m: Module,
  g: Group,
  f: OrdinaryFamily,
  q: number,
  parts: Factors,
  target: readonly number[],
  transport: ReturnType<typeof frame>,
  want: number,
  comparison?: (nodes: number[]) => number,
) {
  const { E, pin, coefficient } = transport;
  const { nodes, theta } = matching(
    m,
    parts.flatMap((t) => t.cycle.flat()),
  );
  const scales = new Map<number, number>();
  let first: number[] = [];
  for (const i of nodes) {
    if (scales.has(i)) {
      continue;
    }
    const orbit = [i];
    while (target[orbit.at(-1)!] !== i) {
      orbit.push(target[orbit.at(-1)!]);
    }
    if (orbit.some((r) => !nodes.includes(r)) || target[theta] !== theta) {
      throw new Error('Nonrational D4 matching');
    }
    if (first.length === 0) {
      first = orbit;
    }
    const values = pin(orbit);
    for (const [k, r] of orbit.entries()) {
      scales.set(r, values[k]);
    }
  }
  const sign = opposition(m, nodes, theta);
  function read() {
    let t = 1;
    if (sign < 0) {
      t = E.neg(t);
    }
    for (const x of scales.values()) {
      t = E.mul(t, x);
    }
    const b = E.mul(coefficient(theta), E.pow(t, (q - 1) / 2));
    if (b === 1) {
      return 1;
    }
    if (b === E.neg(1)) {
      return -1;
    }
    throw new Error('D4 sign has nonquadratic Frobenius return');
  }
  let compare = comparison?.(nodes) ?? 1;
  const names = f.label.slice(0, -1).split(',');
  for (const [i, { reversed }] of parts.entries()) {
    if (reversed && names[i] === '42') {
      compare = -compare;
    }
  }
  if (g.kind === 'e6' && g.form === 'twisted' && parts.some((t) => t.cycle[0].length === 5)) {
    compare = -compare;
  }
  if (compare * read() !== want) {
    let z = twoPrimary(E, E.pow(E.generator, (E.size - 1) / (q ** first.length - 1)));
    for (const r of first) {
      scales.set(r, E.mul(scales.get(r)!, z));
      z = E.pow(z, q);
    }
  }
  if (compare * read() !== want) {
    throw new Error('The diagonal change did not reverse the quadratic mark');
  }
  return { scales, mark: { nodes, theta, sign: read(), comparison: compare } };
}
