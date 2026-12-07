// G2 representations: Meinolf Geck and Jean Michel, MIT Chevie.jl tbl/weylg2.jl.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import assert from 'node:assert/strict';
import type { FixtureAPI } from './FixtureAPI.ts';

type Polynomial = InstanceType<FixtureAPI['MultivariateLaurentPolynomial']>;
type Matrix2 = readonly [readonly [Polynomial, Polynomial], readonly [Polynomial, Polynomial]];

function multiply(a: Matrix2, b: Matrix2): Matrix2 {
  return [
    [
      a[0][0].mul(b[0][0]).add(a[0][1].mul(b[1][0])),
      a[0][0].mul(b[0][1]).add(a[0][1].mul(b[1][1])),
    ],
    [
      a[1][0].mul(b[0][0]).add(a[1][1].mul(b[1][0])),
      a[1][0].mul(b[0][1]).add(a[1][1].mul(b[1][1])),
    ],
  ];
}

function shifted(a: Matrix2, scalar: Polynomial): Matrix2 {
  return [
    [a[0][0].sub(scalar), a[0][1]],
    [a[1][0], a[1][1].sub(scalar)],
  ];
}

function equal(a: Matrix2, b: Matrix2): void {
  for (let i = 0; i < 2; i++) {
    for (let j = 0; j < 2; j++) {
      assert(a[i][j].equals(b[i][j]), 'Exact dihedral matrix identity');
    }
  }
}

/** Certify quadratic/braid relations and every stored trace using explicit two-dimensional matrices. */
export function verifyG2Representations(
  api: FixtureAPI,
  parameters: readonly (readonly [Polynomial, Polynomial])[],
  root: Polynomial,
  words: readonly (readonly number[])[],
  traces: readonly (readonly Polynomial[])[],
): void {
  const [x, y] = parameters[0];
  const [z, t] = parameters[1];
  assert(root.pow(2).equals(x.mul(y).mul(z).mul(t)));
  const zero = api.MultivariateLaurentPolynomial.of(0);
  const one = api.MultivariateLaurentPolynomial.of(1);
  const identity: Matrix2 = [
    [one, zero],
    [zero, one],
  ];
  const nullMatrix: Matrix2 = [
    [zero, zero],
    [zero, zero],
  ];
  const linearRoots = [
    [x, z],
    [y, t],
    [y, z],
    [x, t],
  ] as const;
  for (const [row, roots] of linearRoots.entries()) {
    for (const [column, word] of words.entries()) {
      let trace = one;
      for (const generator of word) {
        assert(generator === 0 || generator === 1);
        trace = trace.mul(roots[generator]);
      }
      assert(trace.equals(traces[row][column]));
    }
  }

  for (const [i, r] of [root, root.neg()].entries()) {
    const S: Matrix2 = [
      [y, one.neg()],
      [zero, x],
    ];
    const T: Matrix2 = [
      [z, zero],
      [r.add(y.mul(z)).add(x.mul(t)), t],
    ];
    equal(multiply(shifted(S, x), shifted(S, y)), nullMatrix);
    equal(multiply(shifted(T, z), shifted(T, t)), nullMatrix);
    const ST = multiply(S, T);
    const TS = multiply(T, S);
    equal(multiply(multiply(ST, ST), ST), multiply(multiply(TS, TS), TS));
    for (const [j, word] of words.entries()) {
      let value = identity;
      for (const generator of word) {
        assert(generator === 0 || generator === 1);
        let matrix = S;
        if (generator === 1) {
          matrix = T;
        }
        value = multiply(value, matrix);
      }
      assert(value[0][0].add(value[1][1]).equals(traces[i + 4][j]));
    }
  }
}
