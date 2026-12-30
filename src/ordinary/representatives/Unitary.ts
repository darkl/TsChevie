import type { Field } from './Field.js';
import { type Algebra, type Matrix, direct, equal, identity, reversal, table } from './Matrix.js';

/** On an l-chain X is the upper shift, skew-adjoint for H_l. Fix one
 * trace-zero element and one trace-one element throughout the construction. */
export function unitaryChains(
  f: Field,
  q: number,
  a: Algebra,
  quadraticGenerator: number = f.generator,
) {
  const { mul, neg, add, inverse, pow } = f;
  let skew = 1,
    traceOne = 1;
  if (f.data.characteristic === 2) {
    const z = quadraticGenerator;
    traceOne = mul(z, inverse(add(z, pow(z, q))));
  } else {
    traceOne = inverse(add(1, 1));
    skew = pow(quadraticGenerator, (q + 1) / 2);
  }
  const cBar = pow(traceOne, q);
  function form(n: number) {
    let lead = 1;
    if (n % 2 === 0) {
      lead = skew;
    }
    const h = reversal(n);
    for (let i = 0; i < n; i++) {
      h[i][n - 1 - i] = lead;
      lead = neg(lead);
    }
    return h;
  }
  function unipotent(n: number) {
    const u = identity(n);
    for (let i = 0; i < n; i++) {
      let x = 1;
      for (let j = i + 1; j < n; j++) {
        u[i][j] = x;
        x = mul(x, cBar);
      }
    }
    return u;
  }
  function normalize(x: number) {
    // The norm of the chosen primitive element generates the base field.
    let t = 1;
    for (let i = 0; i < q - 1; i++) {
      if (mul(x, pow(t, q + 1)) === 1) {
        return t;
      }
      t = mul(t, quadraticGenerator);
    }
    throw new Error('The Hermitian line has zero norm');
  }
  function frame(n: number) {
    // B* w_n B=H_n. Fix the leading isotropic vectors in the indicated order.
    const b = identity(n),
      h = form(n);
    for (let i = 0; i < n - 1 - i; i++) {
      b[n - 1 - i][n - 1 - i] = h[i][n - 1 - i];
    }
    if (n % 2 !== 0) {
      const i = (n - 1) / 2;
      b[i][i] = inverse(normalize(h[i][i]));
    }
    return b;
  }
  function orthonormal(h: Matrix) {
    const n = h.length;
    const basis = identity(n);
    function inner(v: number[], w: number[]) {
      let value = 0;
      for (let i = 0; i < n; i++) {
        if (v[i] === 0) {
          continue;
        }
        const x = pow(v[i], q);
        for (let j = 0; j < n; j++) {
          value = add(value, mul(x, mul(h[i][j], w[j])));
        }
      }
      return value;
    }
    function plus(v: number[], w: number[], c: number) {
      return v.map((x, i) => add(x, mul(c, w[i])));
    }
    for (let i = 0; i < n; i++) {
      let v = basis[i];
      if (inner(v, v) === 0) {
        const w = basis.find((x, j) => j > i && inner(v, x) !== 0);
        if (w === undefined) {
          throw new Error('Degenerate multiplicity form');
        }
        if (inner(w, w) !== 0) {
          const j = basis.indexOf(w);
          basis[j] = v;
          v = w;
        } else {
          v = plus(v, w, mul(traceOne, inverse(inner(v, w))));
        }
      }
      const scale = normalize(inner(v, v));
      v = v.map((x) => mul(x, scale));
      basis[i] = v;
      for (let j = i + 1; j < n; j++) {
        basis[j] = plus(basis[j], v, neg(inner(v, basis[j])));
      }
    }
    return table(n, (i, j) => basis[j][i]);
  }
  function transport(h: Matrix, r: number, label: number) {
    const n = h.length;
    const ambient = form(n);
    const chain = form(r);
    function multiplicity(gram: Matrix) {
      const inv = inverse(chain[0][r - 1]);
      const m = table(n / r, (i, j) => mul(inv, gram[i * r][(j + 1) * r - 1]));
      if (!equal(gram, a.tensor(m, chain))) {
        throw new Error('Incompatible unitary cut');
      }
      return m;
    }
    let p = frame(n);
    if (!equal(ambient, h)) {
      // Work on multiplicity spaces. The resulting isometry commutes with
      // every r-chain arrow, fixing the reference determinant cut.
      const source = orthonormal(multiplicity(h)),
        target = orthonormal(multiplicity(ambient));
      const map = a.times(target, a.solve(source).inverse);
      p = a.times(p, a.tensor(map, identity(r)));
    }
    if (label !== 0) {
      const z = pow(f.generator, -label);
      p[0] = p[0].map((x) => mul(x, z));
      p[n - 1] = p[n - 1].map((x) => mul(x, pow(z, -q)));
    }
    if (!equal(a.times(a.star(p), a.times(reversal(n), p)), h)) {
      throw new Error('Failed Hermitian transport');
    }
    return p;
  }
  return { form, unipotent, transport, orthonormal };
}

/** Odd signed orbits have a Hermitian trace form. In even degree pair
 * a q²-orbit with its conjugate dual using the hyperbolic form. */
export function unitaryOrbit(
  a: Algebra,
  q: number,
  field: Field,
  operator: Matrix,
  period: number,
) {
  const d = operator.length;
  if (period % 2 === 0) {
    const dual = a.solve(a.star(operator)).inverse;
    const gram = table(2 * d, (i, j) => Number(Math.abs(i - j) === d));
    return { operator: direct([operator, dual]), gram };
  }
  const step = BigInt(q) ** BigInt(d);
  const gram = table(d, (i, j) => {
    let power = field.pow(q ** (2 * i), step);
    power = field.mul(power, q ** (2 * j));
    let trace = 0;
    for (let k = 0; k < d; k++) {
      trace = field.add(trace, power);
      power = field.pow(power, q * q);
    }
    if (trace >= q * q) {
      throw new Error('Hermitian trace did not descend');
    }
    return trace;
  });
  return { operator, gram };
}
