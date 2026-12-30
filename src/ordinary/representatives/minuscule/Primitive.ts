import { Rational } from '../../../algebra/Rational.js';
import { moduloOne, pairing } from '../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import { identity, matrices, equal, type Matrix } from '../Matrix.js';
import { splittingField, type Field } from '../Field.js';
import { generators, lie, span } from './Lie.js';
import type { chains } from './Chains.js';
import type { lift } from './Lift.js';
import type { Module } from './Module.js';

export type Position = 'lifting' | 'nonlifting' | 'both';

/** The selected alcoves put the perpendicular line on α₂.
 * Keep the actual SC coordinate, including its half-period. */
export function reference(m: Module, t: ReturnType<typeof lift>) {
  const x = m.dual[3].map((v) => moduloOne(v.div(4)));
  const turn = moduloOne(t.x[1].sub(x[1]));
  if (x.some((v, i) => i !== 1 && !t.x[i].equals(v)) || t.scalar.mul(2).denominator !== 1n) {
    throw new Error('Unexpected primitive E7 alcove');
  }
  const turns = m.weights.map((w) => moduloOne(pairing(w, x).add(t.scalar)));
  return { turn, origin: { ...t, x, turns } };
}

/** Recover the missing lower arrow on the twelve doublets.
 * X is an isomorphism from weight −1 to weight 1 and kills
 * the remaining weight spaces. */
function quarter(b: Field, c: ReturnType<typeof chains>) {
  const { times, star } = matrices(b),
    { combine, difference } = lie(b);
  const half = b.inverse(2),
    H = c.perpendicular;
  const X = c.simple[c.paths.find((p) => p.length === 1)![0]].X;
  const P = times(H, H),
    high = combine([half, half], [P, H]),
    low = difference(high, H);
  const A = span(
    b,
    star(X).map((r) => r.slice()),
  );
  if (A.pivots.length !== 12) {
    throw new Error('Missing perpendicular doublets');
  }
  const Y = times(low, star(star(high).map((r) => A.coordinates(r))));
  if (!equal(times(X, Y), high) || !equal(times(Y, X), low)) {
    throw new Error('Incorrect perpendicular sl2');
  }
  // On the doublets J has eigenvalues ±i. It vanishes on the 32.
  const J = difference(X, Y),
    rotation = combine([1, b.neg(1), 1], [identity(56), P, J]);
  return { J, P, rotation };
}

function scaled(b: Field, M: Matrix, k: number) {
  return M.map((r) => r.map((v) => b.mul(k, v)));
}

/** The eigenvalue lies in the quadratic field. Use the odd part
 * of the multiplicative group order followed by the successive 2-primary bits. */
function squareRoot(E: Field, d: number) {
  let odd = E.size - 1;
  while (odd % 2 === 0) {
    odd /= 2;
  }
  let x = E.pow(d, (odd + 1) / 2),
    v = E.pow(E.generator, odd);
  let y = E.mul(E.mul(x, x), E.inverse(d));
  let e = (E.size - 1) / odd;
  while (e > 2) {
    if (E.pow(y, e / 4) !== 1) {
      x = E.mul(x, v);
      y = E.mul(y, E.mul(v, v));
    }
    v = E.mul(v, v);
    e /= 2;
  }
  if (E.mul(x, x) !== d) {
    throw new Error('Inseparable primitive torus');
  }
  return x;
}

function eigen(b: Field, M: Matrix) {
  const { times } = matrices(b);
  const i = M.findIndex((r) => r.some((x) => x !== 0));
  if (i < 0) {
    return 0;
  }
  const j = M[i].findIndex((x) => x !== 0);
  const cube = times(times(M, M), M);
  const d = b.mul(cube[i][j], b.inverse(M[i][j]));
  if (!equal(cube, scaled(b, M, d))) {
    throw new Error('Invalid perpendicular semisimple operator');
  }
  return d;
}

// A nonzero quadratic form over an odd field is nonzero on a
// basis vector or a sum of two basis vectors.
function* combinations(b: Field, basis: Matrix[]) {
  yield* basis;
  for (const [i, x] of basis.entries()) {
    for (const y of basis.slice(i + 1)) {
      yield lie(b).combine([1, 1], [x, y]);
    }
  }
}

/** In the A₇ centralizer the pair is free of rank two over
 * Fbar[t]/t⁴. In the off-diagonal space of its centralizer
 * take a semisimple lift and select the other rational torus.
 * The conjugator is in the connected multiplicity group. */
function exchanged(b: Field, lieA: Matrix[], U: Matrix, J: Matrix, tau: number) {
  const { bracket, combine, subspace } = lie(b),
    { power } = matrices(b);
  const C = subspace(lieA, (x) => bracket(U, x).flat());
  if (C.length !== 15) {
    throw new Error('Incorrect centralizer of the regular pair');
  }
  const q = b.size;
  let r = BigInt(q) ** 2n;
  while (r < 56n) {
    r *= BigInt(q) ** 2n;
  }
  for (const x of combinations(b, C)) {
    // ad(J) kills both diagonal blocks. On the natural 8 it
    // has eigenvalues ±i on the off-diagonal blocks.
    const W = power(bracket(J, x), r);
    const d = eigen(b, W);
    if (d === 0) {
      continue;
    }
    const V = bracket(J, W);
    for (let t = 0; t < q; t++) {
      const square = b.mul(d, b.add(1, b.mul(t, t)));
      if (square === 0 || b.pow(square, (q - 1) / 2) === [1, b.neg(1)][Number(tau < 0)]) {
        continue;
      }
      const M = combine([1, t], [W, V]);
      if (eigen(b, M) !== square) {
        throw new Error('Wrong rotation of the multiplicity torus');
      }
      return { M, d: square };
    }
  }
  throw new Error('No exchanged Cartan on the two regular blocks');
}

/** Replace the torus of the perpendicular SL₂ without changing the
 * Spin factor. Projection to the two extremal weight spaces detects
 * the ±2 root spaces even when ±2 coincide with ∓1 modulo three. */
function otherLine(b: Field, ambient: Matrix[], M: Matrix, d: number, P: Matrix) {
  const { times } = matrices(b),
    { combine, bracket } = lie(b);
  const inv = b.inverse(d);
  const pair: Matrix[] = [];
  for (const x of ambient) {
    const Z = combine([1, b.neg(inv)], [times(P, times(x, P)), times(M, times(x, M))]);
    if (
      span(
        b,
        [...pair, Z].map((r) => r.flat()),
      ).pivots.length > pair.length
    ) {
      pair.push(Z);
    }
    if (pair.length === 2) {
      break;
    }
  }
  for (const Z of combinations(b, pair)) {
    const u = eigen(b, Z);
    if (u === 0) {
      continue;
    }
    const L = scaled(b, bracket(M, Z), b.inverse(2));
    // Include the point at infinity, which can be the only
    // line of the required square class over the prime field.
    for (let h = 0; h <= b.size; h++) {
      const s = Number(h < b.size),
        t = h * s + 1 - s;
      const z = b.mul(u, b.add(s, b.neg(b.mul(d, b.mul(t, t)))));
      if (z === 0 || b.pow(b.mul(z, d), (b.size - 1) / 2) === 1) {
        continue;
      }
      const N = combine([s, t], [Z, L]);
      if (!equal(times(N, N), scaled(b, P, z))) {
        throw new Error('Wrong complementary SL2');
      }
      return { M: N, d: z };
    }
  }
  throw new Error('Missing second line orientation');
}

/** In the split relative position the two four-spaces give a
 * rational parabolic. Its abelian radical consists of operators on
 * the 8 with one off-diagonal block. The joining coefficient is a
 * nonzero linear functional, so one basis vector always works. */
function join(b: Field, lieA: Matrix[], H: Matrix, U: Matrix) {
  const { bracket, subspace, difference, combine } = lie(b),
    { times } = matrices(b);
  const radical = subspace(lieA, (x) => difference(bracket(H, x), x).flat());
  if (radical.length !== 16) {
    throw new Error('Wrong 4+4 parabolic radical');
  }
  for (const x of radical) {
    const square = times(x, x);
    if (times(x, square).some((r) => r.some((z) => z !== 0))) {
      throw new Error('Non-nilpotent parabolic arrow');
    }
    const step = combine([1, 1, b.inverse(2)], [identity(56), x, square]);
    const regular = times(U, step);
    if (subspace(lieA, (y) => bracket(y, regular).flat()).length === 7) {
      return { regular, step };
    }
  }
  throw new Error('Missing regular A7 extension');
}

// A single section has four regular pairs, independently of
// the size of the line torus. Release them with the Cartan.
type Chains = ReturnType<typeof chains>;
const pairs = new WeakMap<Chains, Map<string, ReturnType<typeof exchanged>>>();
const centralizers = new WeakMap<Chains, Matrix[]>();

/** Transport the marked regular pair to the requested centralizer.
 * The lifting position and the exchanged position in A₇ have
 * opposite local signs, already accounted for in the input U. */
export function primitive(
  m: Module,
  b: Field,
  S: Matrix,
  U: Matrix,
  c: ReturnType<typeof chains>,
  turn: Rational,
  position: Position,
  regular: boolean,
) {
  const q = b.size,
    E = splittingField(b, 2),
    a = matrices(b),
    { combine, bracket, subspace } = lie(b);
  const { J, P, rotation } = quarter(b, c);
  const tau = ([1, -1] as const)[Number(q % 4 === 3)];
  const i = E.at(new Rational(1, 4)),
    z = E.at(turn);
  let returnSign = tau,
    change: Matrix = rotation,
    unipotent = U;
  let step: Matrix | undefined;
  const v = a.times(S, rotation);
  if (position === 'both' && z !== i) {
    throw new Error('Unexpected A7 line parameter');
  }
  let axis = J,
    d = b.neg(1),
    projection = P;
  if (position === 'nonlifting' || regular) {
    let A = centralizers.get(c);
    if (A === undefined) {
      A = subspace(generators(m, b), (x) => bracket(v, x).flat());
      if (A.length !== 63) {
        throw new Error('Expected a rational A7');
      }
      centralizers.set(c, A);
    }
    if (position === 'nonlifting' || tau === -1) {
      let frames = pairs.get(c);
      if (frames === undefined) {
        frames = new Map<string, ReturnType<typeof exchanged>>();
        pairs.set(c, frames);
      }
      const key = JSON.stringify(U);
      let alternate = frames.get(key);
      if (alternate === undefined) {
        alternate = exchanged(b, A, U, J, tau);
        frames.set(key, alternate);
      }
      axis = alternate.M;
      d = alternate.d;
      projection = scaled(b, a.times(axis, axis), b.inverse(d));
    }
    if (regular) {
      const H = scaled(b, axis, E.inverse(squareRoot(E, d)));
      const r = join(b, A, H, U);
      unipotent = r.regular;
      step = r.step;
    }
    if (position === 'nonlifting') {
      // β'(i) is defined only up to the central −1 in SL₂.
      // Its inverse has the same defect as the requested replacement.
      const inv = E.neg(E.mul(i, E.inverse(squareRoot(E, d))));
      if (inv < q) {
        throw new Error('Unexpected nonlifting quarter turn');
      }
      const W = axis;
      if (E.pow(z, q + tau) !== b.neg(1)) {
        const line = otherLine(b, generators(m, b), axis, d, projection);
        axis = line.M;
        d = line.d;
      }
      returnSign = ([1, -1] as const)[Number(b.pow(d, (q - 1) / 2) !== 1)];
      const w = E.inverse(z),
        half = b.inverse(2);
      const cos = E.mul(E.mul(half, E.add(z, w)), inv);
      const sin = E.mul(E.mul(half, E.add(z, E.neg(w))), E.mul(inv, E.inverse(squareRoot(E, d))));
      if (cos >= q || sin >= q) {
        throw new Error('Incorrect perpendicular defect cancellation');
      }
      const correction = combine(
        [1, b.neg(1), cos, sin],
        [identity(56), projection, W, a.times(W, axis)],
      );
      change = a.times(rotation, correction);
    }
  }
  if (position === 'lifting') {
    returnSign = ([1, -1] as const)[Number(E.pow(z, q - 1) !== 1)];
    // A lifting line can have either return. Choose a rational
    // companion in the original perpendicular SL₂.
    const trace = E.add(z, E.inverse(z));
    if (trace >= q) {
      throw new Error('Nonrational perpendicular trace');
    }
    const X = c.simple[c.paths.find((p) => p.length === 1)![0]].X;
    const high = a.times(X, lie(b).difference(X, J));
    change = combine([1, 1, trace], [lie(b).difference(identity(56), P), J, high]);
  }
  if (E.pow(z, q - returnSign) !== [1, b.neg(1)][Number(position === 'nonlifting')]) {
    throw new Error('Wrong half-spin line defect');
  }
  if (change.some((r) => r.some((x) => x >= q))) {
    throw new Error('Nonrational primitive descent');
  }
  return {
    semisimple: a.times(S, change),
    unipotent,
    chart: {
      position,
      turn: String(turn),
      returnSign,
      change,
      ...(step !== undefined && { step }),
    },
  };
}
