import { modularInverse } from '../../../algebra/Rational.js';
import type { Field } from '../Field.js';
import { equal, identity, matrices, table, type Matrix } from '../Matrix.js';
import { unitaryChains } from '../Unitary.js';
import { reflection, type Step } from './Factor.js';

/** Project a nonzero scalar onto the 2-primary subgroup. Over a
 * field of characteristic two this projection is trivial. */
export function twoPrimary(E: Field, x: number) {
  let odd = BigInt(E.size - 1),
    part = 1n;
  while (odd % 2n === 0n) {
    odd /= 2n;
    part *= 2n;
  }
  return E.pow(x, odd * modularInverse(odd, part));
}

/** Gauss elimination by adjacent SL2's, retaining every elementary
 * factor. A nonadjacent shear is the commutator of the adjacent ones. */
function specialWord(E: Field, V: Matrix) {
  const a = matrices(E),
    { inverse, neg } = E;
  const n = V.length;
  const steps: Step[] = [];
  let g = V;
  function peel(word: Step[]) {
    for (const { node, sign, parameter } of word) {
      const X = identity(n);
      X[node + Number(sign < 0)][node + Number(sign > 0)] = neg(parameter);
      g = a.times(X, g);
    }
    steps.push(...word);
  }
  function shear(i: number, j: number, t: number): Step[] {
    if (Math.abs(i - j) === 1) {
      let sign: 1 | -1 = 1;
      if (i > j) {
        sign = -1;
      }
      return [{ node: Math.min(i, j), sign, parameter: t }];
    }
    const k = Math.floor((i + j) / 2);
    return [...shear(i, k, t), ...shear(k, j, 1), ...shear(i, k, neg(t)), ...shear(k, j, neg(1))];
  }
  for (let i = 0; i < n - 1; i++) {
    if (g[i][i] === 0) {
      const k = g.findIndex((row, k) => k > i && row[i] !== 0);
      peel(shear(i, k, 1));
    }
    const d = g[i][i];
    peel([...reflection(E, i, d), ...reflection(E, i, neg(1))]);
    for (let j = i + 1; j < n; j++) {
      peel(shear(j, i, g[j][i]));
    }
  }
  for (let i = n - 2; i >= 0; i--) {
    for (let j = i + 1; j < n; j++) {
      peel(shear(i, j, g[i][j]));
    }
  }
  if (!equal(g, identity(n))) {
    throw new Error('Invalid special linear factorization');
  }
  return steps;
}

/** Restrict a negative 3-cycle to the complementary A2. After
 * descending the involution the Frobenius there is J F(g)^(-t) J^-1.
 * If F²(V)=VP² then V P F(V)^t is Hermitian. Identify this form with
 * J and normalize one column, which leaves its eigenline unchanged. */
export function cubic(
  E: Field,
  q: number,
  reverse: boolean,
  dual?: number[],
  pinned: boolean = false,
) {
  return cyclicBasis(E, q, 3, reverse, dual, pinned);
}

/** A Vandermonde basis for an odd cycle on a chain of type A.
 * On a negative cycle, choose the power ordering so F² shifts by
 * two places, then identify the resulting Hermitian form. */
export function cyclicBasis(
  E: Field,
  q: number,
  n: 3 | 5,
  reverse: boolean,
  dual: number[] | undefined,
  pinned: boolean,
) {
  const a = matrices(E),
    { mul, neg, pow, inverse } = E;
  const order = Array.from({ length: n }, (_, i) => i);
  if (reverse) {
    order.reverse();
  }
  let stride = q;
  if (dual !== undefined) {
    stride = q * q;
  }
  // The ambient splitting field can be larger than the span of this cycle.
  const primitive = pow(E.generator, (E.size - 1) / (stride ** n - 1));
  const exponents = order.slice();
  if (dual !== undefined) {
    for (const [j, k] of order.entries()) {
      exponents[j] = (((n - 1) / 2) * k) % n;
    }
  }
  let V = table(n, (i, j) => pow(primitive, i * stride ** exponents[j]));
  if (dual !== undefined) {
    const J = identity(n);
    for (let i = 1; i < n; i++) {
      J[i][i] = neg(mul(J[i - 1][i - 1], dual[i - 1]));
    }
    const P = table(n, (i, j) => Number((exponents[i] + (n - 1) / 2) % n === exponents[j]));
    const U = matrices(E, q);
    const gram = a.times(V, a.times(P, U.star(V)));
    if (!equal(gram, U.star(gram))) {
      throw new Error('Inconsistent Hermitian return');
    }
    const z = pow(E.generator, (E.size - 1) / (q * q - 1));
    const { orthonormal } = unitaryChains(E, q, U, z);
    const T = a.times(orthonormal(gram), a.solve(orthonormal(J)).inverse);
    V = a.times(U.star(T), V);
  }
  const t = inverse(a.solve(V).determinant);
  if (pinned) {
    // The odd part is rational in the linear case and has norm
    // one in the unitary case (det J has 2-power order). Correct
    // a row by that part and an eigenline by the remaining factor.
    const z = twoPrimary(E, t);
    const u = mul(t, inverse(z));
    if ((dual === undefined && pow(u, q) !== u) || (dual !== undefined && pow(u, q + 1) !== 1)) {
      throw new Error('Incompatible determinant correction');
    }
    V[0] = V[0].map((x) => mul(x, u));
    for (const row of V) {
      row[0] = mul(row[0], z);
    }
  } else {
    for (const row of V) {
      row[0] = mul(row[0], t);
    }
  }
  return specialWord(E, V);
}
