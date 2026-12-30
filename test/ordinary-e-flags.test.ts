import { it, expect } from 'vitest';
import { fields } from '../src/ordinary/representatives/Field.js';
import { identity, matrices, table, type Matrix } from '../src/ordinary/representatives/Matrix.js';
import { unitaryPairs } from '../src/ordinary/representatives/minuscule/Quartet.js';
import { eliminate } from './ordinary-matrix-kernel.js';

/** Independent Harish-Chandra induction. Enumerate isotropic two-step
 * flags with regular projections. Complete to a unitary basis and
 * take the quadratic character of its determinant. */
function induction(q: number, name: string) {
  const n = name.split('').reduce((s, d) => s + Number(d), 0);
  const E = fields(q, true).base,
    a = matrices(E, q);
  const { add, neg, mul, inverse, pow } = E;
  const X = unitaryPairs(E, name.split('').map(Number));
  const I = identity(n);
  const J = table(n, (i, j) => (i + j === n - 1 ? (i % 2 === 0 ? 1 : neg(1)) : 0));
  a.checkForm(X, J);
  const N = a.times(
    table(n, (i, j) => mul(2, add(X[i][j], neg(I[i][j])))),
    a.solve(table(n, (i, j) => add(X[i][j], I[i][j]))).inverse,
  );
  const dot = (u: readonly number[], v: readonly number[]) =>
    u.reduce((s, x, i) => add(s, mul(x, v[i])), 0);
  const dual = (u: number[]) => I.map((_, i) => mul(pow(u[n - 1 - i], q), J[n - 1 - i][i]));
  const times = (A: Matrix, v: number[]) => A.map((row) => dot(row, v));
  const square = a.times(N, N);
  const extend = (sub: number[][], all: number[][]) => {
    const a = sub.slice();
    for (const v of all) {
      if (eliminate(E, [...a, v]).rank > a.length) {
        a.push(v);
      }
    }
    return a.slice(sub.length);
  };
  function* lines(rows: number[][], initial: number[], line: boolean): Generator<number[]> {
    if (rows.length === 0) {
      if (!line) {
        yield initial;
      }
      return;
    }
    for (let i = 0; i < (line ? 2 : E.size); i++) {
      yield* lines(
        rows.slice(1),
        initial.map((x, j) => add(x, mul(i, rows[0][j]))),
        line && i === 0,
      );
    }
  }
  const row = (v: number[], A: Matrix) =>
    I.map((_, i) => v.reduce((s, x, j) => add(s, mul(x, A[j][i])), 0));
  function sum(L: number[][]): number {
    const r = L.length,
      middle = n - 2 * r;
    const duals = L.map(dual);
    if (middle <= 2) {
      const U = L.slice();
      let weight = 1;
      if (middle === 2) {
        const basis = extend(L, eliminate(E, duals).kernel);
        const v = basis.find((t) => eliminate(E, [...L, times(N, t)]).rank > r);
        if (v === undefined) {
          return 0;
        }
        const w = times(N, v),
          h = dot(dual(w), v);
        U.push(
          w.map((x) => mul(inverse(h), x)),
          v,
        );
        weight = pow(h, (q - 1) / 2);
      }
      const D = extend(U, I);
      const pairing = table(r, (i, j) => dot(duals[i], D[j]));
      const B = table(r, (i, j) => J[i][n - r + j]);
      const determinant = mul(
        a.solve([...U, ...D]).determinant,
        mul(a.solve(B).determinant, inverse(a.solve(pairing).determinant)),
      );
      const sign = mul(weight, pow(determinant, (q + 1) / 2));
      if (sign === 1) {
        return 1;
      }
      if (sign === neg(1)) {
        return -1;
      }
      throw new Error('bad flag determinant');
    }
    const ann = r === 0 ? I : eliminate(E, L).kernel;
    const preimage = (A: Matrix) => eliminate(E, [...duals, ...ann.map((v) => row(v, A))]).kernel;
    const ker = preimage(N);
    const zero = Array<number>(n).fill(0);
    let result = 0;
    for (const lift of lines(extend(ker, preimage(square)), zero, true)) {
      const w = times(N, lift);
      for (const v of lines(extend([...L, w], ker), lift, false)) {
        if (dot(dual(w), v) === 0 && dot(dual(v), v) === 0) {
          result += sum([...L, w, v]);
        }
      }
    }
    return result;
  }
  return sum([]);
}
for (const q of [3, 5]) {
  const values: Record<string, number> = {
    '4': 1,
    '22': q * (1 + q),
    '42': -q,
    '6': 1,
    '222': q ** 3 * (1 + q ** 3),
  };
  if (q === 3) {
    Object.assign(values, {
      '8': 1,
      '62': q * (1 + q),
      '44': q ** 2 * (1 + q + 2 * q * q),
      '422': q ** 3 * (1 + q) * (1 + q ** 2),
    });
  }
  for (const [part, expected] of Object.entries(values)) {
    it(
      'checks the unitary orientation of ' + part + ' at q=' + q,
      () => {
        expect(induction(q, part)).toBe(expected);
      },
      90000,
    );
  }
}
