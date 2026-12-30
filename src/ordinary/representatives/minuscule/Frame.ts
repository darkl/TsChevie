import type { Field } from '../Field.js';
import { splittingField } from '../Field.js';
import { identity, matrices, type Matrix } from '../Matrix.js';
import { cubic, cyclicBasis, twoPrimary } from '../f4/Cubic.js';
import { arrows } from './Roots.js';
import { form, type Module } from './Module.js';
import type { plan } from './DescentPlan.js';

type Action = readonly number[];

/** Rational pinning of a cycle of root spaces. The sum of the
 * iterates of c F^k is nonzero on some power of the field generator
 * by independence of the distinct field automorphisms. */
function scale(E: Field, Q: number, c: number) {
  if (c === 1) {
    return 1;
  }
  let z = 1;
  for (let bound = 1; bound < E.size; bound *= Q) {
    let t = 0,
      x = z;
    for (let k = 1; k < E.size; k *= Q) {
      t = E.add(t, x);
      x = E.mul(c, E.pow(x, Q));
    }
    if (x !== z) {
      throw new Error('Inconsistent root multiplier norm');
    }
    if (t !== 0) {
      return t;
    }
    z = E.mul(z, E.generator);
  }
  throw new Error('Missing rational root generator');
}

/** Produce H with H⁻¹F(H) in the normalizer of the pinned torus.
 * Each switch is a rank-one change of basis over a quadratic
 * extension of the returning field, transported along its orbit. */
export function frame(
  m: Module,
  q: number,
  b: Field,
  p: NonNullable<ReturnType<typeof plan>>,
  primary: boolean = false,
) {
  const twisted = b.size !== q;
  const E = splittingField(b, p.degree / (1 + Number(twisted)));
  const pinned = primary || E.data.characteristic === 2;
  const { mul, pow, neg, add, inverse } = E,
    a = matrices(E),
    n = m.weights.length;
  const N = m.datum.N,
    edges = arrows(m);
  const J = form(m, E);
  let H = identity(n);
  function sl2(r: number, high: number, low: number, d: number) {
    const minus = r >= N;
    for (const { high: i, low: j, sign } of edges[r % N]) {
      let x = i,
        y = j;
      if (minus) {
        x = j;
        y = i;
      }
      const h = H.map((row) => row[x]),
        l = H.map((row) => row[y]);
      if (sign < 0) {
        high = neg(high);
        low = neg(low);
      }
      for (const [k, row] of H.entries()) {
        row[x] = add(h[k], mul(low, l[k]));
        row[y] = add(mul(high, h[k]), mul(d, l[k]));
      }
      if (sign < 0) {
        high = neg(high);
        low = neg(low);
      }
    }
  }
  function change(i: number) {
    for (const { high, low } of m.pairs[i]) {
      for (const row of H) {
        [row[high], row[low]] = [row[low], neg(row[high])];
      }
    }
  }
  function transport(t: Action) {
    let F = H.map((row) => row.map((x) => pow(x, q)));
    if (twisted) {
      F = a.times(J, a.times(a.star(a.solve(F).inverse), J));
    }
    const C = a.times(a.solve(H).inverse, F);
    const image = H.map((_, j) => C.findIndex((row) => row[j] !== 0));
    if (new Set(image).size !== n || C.some((row) => row.filter((x) => x !== 0).length !== 1)) {
      throw new Error('Nonmonomial Lang return');
    }
    const weight = image.map((i, j) => C[i][j]);
    if (E.data.characteristic === 2 && weight.some((x) => x !== 1)) {
      throw new Error('Expected the sign-free Weyl lift');
    }
    if (primary && weight.some((x) => twoPrimary(E, x) !== x)) {
      throw new Error('Non-binary torsion in a cubic descent');
    }
    function coefficient(r: number) {
      const e = edges[r % N][0];
      let x = e.high,
        y = e.low,
        sign = e.sign;
      if (r >= N) {
        [x, y] = [y, x];
      }
      if (twisted) {
        sign *= -m.signs[x] * m.signs[y];
        [x, y] = [m.opposite[y], m.opposite[x]];
      }
      const s = t[r];
      let i = image[x],
        j = image[y];
      if (s >= N) {
        [i, j] = [j, i];
      }
      const edge = edges[s % N].find((e) => e.high === i && e.low === j);
      if (edge === undefined) {
        throw new Error('Incorrect Weyl action on a root string');
      }
      const c = mul(weight[x], inverse(weight[y]));
      if (sign !== edge.sign) {
        return neg(c);
      }
      return c;
    }
    function pin(orbit: Action) {
      let c = 1;
      for (const r of orbit) {
        c = mul(coefficient(r), pow(c, q));
      }
      let x = scale(E, q ** orbit.length, c);
      if (primary) {
        x = twoPrimary(E, x);
      }
      return orbit.map((r) => {
        const u = x;
        x = mul(coefficient(r), pow(x, q));
        return u;
      });
    }
    return { pin, coefficient };
  }
  for (const step of p.steps) {
    if (step.kind === 'change') {
      change(step.node);
      continue;
    }
    const { pin, coefficient } = transport(step.before);
    if (step.kind === 'switch') {
      const d = step.orbit.length,
        Q = q ** d;
      let z = pow(E.generator, (E.size - 1) / (Q * Q - 1));
      if (E.data.characteristic === 2) {
        z = mul(z, inverse(add(z, pow(z, Q))));
      } else if (primary) {
        // z^Q = -z, so the column difference has 2-power order.
        let d = 2;
        while ((Q - 1) % d === 0) {
          d *= 2;
        }
        z = mul(pow(E.generator, (E.size - 1) / d), inverse(2));
      }
      const scales = pin(step.orbit);
      for (const [i, r] of step.orbit.entries()) {
        const u = scales[i];
        const w = pow(z, Q),
          delta = inverse(add(w, neg(z)));
        sl2(r, mul(u, delta), mul(z, inverse(u)), mul(w, delta));
        z = pow(z, q);
      }
    } else if (step.kind === 'exchange') {
      const nodes = step.pair.map((r) => [r, step.before[r]]);
      const units = nodes.map(pin);
      for (const { node, parameter, sign } of cubic(E, q * q, false, undefined, pinned)) {
        for (const [j, r] of nodes[node].entries()) {
          const c = pow(parameter, q ** j),
            u = units[node][j];
          if (sign === 1) {
            sl2(r, mul(c, u), 0, 1);
          } else {
            sl2(r, 0, mul(c, inverse(u)), 1);
          }
        }
      }
    } else {
      const { dual, pair } = step;
      const scales = pair.map((r) => {
        if (dual) {
          return pin([r, (r + N) % (2 * N)])[0];
        }
        return pin([r])[0];
      });
      let signs: number[] | undefined;
      if (dual) {
        signs = pair.map((r, i) => mul(coefficient(r), pow(scales[i], q + 1)));
      }
      for (const { node, parameter, sign } of cyclicBasis(
        E,
        q,
        ([3, 5] as const)[Number(step.kind === 'quintic')],
        dual,
        signs,
        pinned,
      )) {
        const r = pair[node],
          u = scales[node];
        if (sign === 1) {
          sl2(r, mul(parameter, u), 0, 1);
        } else {
          sl2(r, 0, mul(parameter, inverse(u)), 1);
        }
      }
    }
  }
  const { pin, coefficient } = transport(p.target);
  for (let i = 0; i < m.rank; i++) {
    coefficient(i);
  }
  function descend(x: Matrix) {
    const y = a.conjugate(H, x);
    if (y.some((row) => row.some((v) => v >= b.size))) {
      throw new Error('Nonrational minuscule descent');
    }
    return y;
  }
  return { E, H, pin, descend, coefficient };
}
