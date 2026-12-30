import { lcm, type Rational } from '../../../algebra/Rational.js';
import { moduloOne, pairing } from '../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import { splittingField, type Field } from '../Field.js';
import type { Module } from './Module.js';
import type { lift } from './Lift.js';

function extensionDegree(q: number, n: bigint) {
  let x = 1n;
  for (let d = 1; d <= 30; d++) {
    x *= BigInt(q);
    if ((x - 1n) % n === 0n) {
      return d;
    }
  }
  throw new RangeError('Unsupported minuscule splitting degree');
}

/** Exterior traces in arbitrary characteristic. Include the zero
 * weights in the adjoint. For E₇ the second fundamental module has
 * weights Wω₂ and six copies of Wω₇. */
export function traces(m: Module, b: Field, { x, scalar, turns }: ReturnType<typeof lift>) {
  const order = turns.reduce((n, t) => lcm(n, t.denominator), 1n);
  const E = splittingField(b, extensionDegree(b.size, order));
  const values = new Map<string, number>();
  function at(t: Rational) {
    const u = moduloOne(t),
      k = u.toString();
    let v = values.get(k);
    if (v === undefined) {
      v = E.at(u);
      values.set(k, v);
    }
    return v;
  }
  const e = Array<number>(turns.length + 1).fill(0);
  e[0] = 1;
  for (const [i, t] of turns.entries()) {
    const a = at(t);
    for (let j = i + 1; j > 0; j--) {
      e[j] = E.add(e[j], E.mul(a, e[j - 1]));
    }
  }
  const y = m.K.map((row) => pairing(row, x));
  let adj = 0,
    alt = 0,
    extra = 0;
  function root(a: number) {
    alt = E.add(alt, E.mul(a, adj));
    adj = E.add(adj, a);
  }
  for (let i = 0; i < m.rank; i++) {
    root(1);
  }
  for (const w of m.datum.roots) {
    root(at(pairing(w, y)));
  }
  for (const w of m.extra) {
    extra = E.add(extra, at(pairing(w, x).add(scalar)));
  }
  if ([adj, alt, extra, ...e].some((v) => v >= b.size)) {
    throw new Error('The selected weight characters do not descend to the entry field');
  }
  return { order, e, adj, alt, extra, field: E.data };
}

/** Triangular inversion of principal minors on the Steinberg section.
 * Only dominant subsets can contribute a diagonal minor. Its degree in
 * each digit is the corresponding simple pairing of the total weight.
 * Use scaled parameters c^charge(i) t_i throughout, even when c itself
 * is outside the entry field. */
export function parameters(m: Module, b: Field, scalar: Rational, data: ReturnType<typeof traces>) {
  const { add, mul, neg } = b;
  const { e, adj, alt, extra } = data;
  const a = add(adj, 1);
  if (m.rank === 6) {
    const h = b.at(scalar.mul(-3));
    const u = e[1],
      v = mul(e[26], b.pow(h, 9));
    const l = add(mul(e[2], h), v);
    const r = add(mul(e[25], b.pow(h, 8)), u);
    const z = add(add(mul(e[3], h), mul(u, v)), adj);
    return [u, a, l, z, r, v];
  }
  const h = b.at(scalar.mul(-2));
  // On the six-dimensional weight space of ω₇ in V(ω₂)
  // the degree-one coefficient is the Coxeter trace on E₆.
  const v = e[1];
  let t = extra;
  for (let i = 0; i < 7; i++) {
    t = add(t, v);
  }
  const u = add(mul(e[2], h), adj);
  const w = add(alt, u);
  const k = add(add(mul(e[3], h), mul(a, v)), add(t, neg(add(v, v))));
  const z = add(add(mul(e[4], mul(h, h)), mul(adj, u)), mul(mul(v, h), add(t, neg(v))));
  return [a, t, w, z, k, u, v];
}

/** In the product x_i(t_i)n_i move each positive factor to the
 * front. Its root is β_i = n_1...n_{i−1} α_i. Conjugate so that
 * β_i has value c^charge(i). The residual factor on a weight w
 * follows from w−Cw = Σ w_i β_i for the section Coxeter element C. */
export function scales(m: Module, b: Field, scalar: Rational) {
  return m.weights.map((w) => {
    const charge = w.reduce((s, c, i) => s + c * m.charge[i], 0);
    return b.at(scalar.mul(1 - charge));
  });
}
