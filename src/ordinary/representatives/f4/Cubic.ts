import type { Field } from '../Field.js';
import { equal, identity, matrices, table, type Matrix } from '../Matrix.js';
import { unitaryChains } from '../Unitary.js';
import { reflection, type Step } from './Factor.js';

/** Gauss elimination by adjacent SL2's, retaining every elementary
 * factor. A nonadjacent shear is the commutator of the adjacent ones. */
function specialWord(E: Field, V: Matrix) {
  const a = matrices(E),
    { inverse, neg } = E;
  const steps: Step[] = [];
  let g = V;
  function peel(word: Step[]) {
    for (const { node, sign, parameter } of word) {
      const X = identity(3);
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
    return [...shear(i, 1, t), ...shear(1, j, 1), ...shear(i, 1, neg(t)), ...shear(1, j, neg(1))];
  }
  for (let i = 0; i < 2; i++) {
    if (g[i][i] === 0) {
      const k = g.findIndex((row, k) => k > i && row[i] !== 0);
      peel(shear(i, k, 1));
    }
    const d = g[i][i];
    peel([...reflection(E, i, d), ...reflection(E, i, neg(1))]);
    for (let j = i + 1; j < 3; j++) {
      peel(shear(j, i, g[j][i]));
    }
  }
  for (let i = 1; i >= 0; i--) {
    for (let j = i + 1; j < 3; j++) {
      peel(shear(i, j, g[i][j]));
    }
  }
  if (!equal(g, identity(3))) {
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
  const a = matrices(E),
    { mul, neg, pow, inverse } = E;
  const order = [0, 1, 2];
  if (reverse) {
    order.reverse();
  }
  let stride = q;
  if (dual !== undefined) {
    stride = q * q;
  }
  // A commuting involution can require an ambient field of degree six
  // even for a positive cycle. Its columns still close over degree three.
  const primitive = pow(E.generator, (E.size - 1) / (stride ** 3 - 1));
  let V = table(3, (i, j) => pow(primitive, i * stride ** order[j]));
  if (dual !== undefined) {
    const J = identity(3);
    J[1][1] = neg(dual[0]);
    J[2][2] = mul(dual[0], dual[1]);
    const P = table(3, (i, j) => Number((order[i] + 1) % 3 === order[j]));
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
    // In characteristic two a row correction preserves the exact
    // cyclic permutation, also in the norm-one unitary case.
    V[0] = V[0].map((x) => mul(x, t));
  } else {
    for (const row of V) {
      row[0] = mul(row[0], t);
    }
  }
  return specialWord(E, V);
}
