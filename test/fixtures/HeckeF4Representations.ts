// Polynomial F4 representations follow MIT Chevie.jl src/tbl/weylf4.jl.
// Meinolf Geck and Jean Michel; Copyright (C) 1994-2012 The Chevie Team.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import assert from 'node:assert/strict';
import type { MultivariateInput } from '../../src/algebra/MultivariateTypes.js';
import type { FixtureAPI } from './FixtureAPI.ts';

type Polynomial = InstanceType<FixtureAPI['MultivariateLaurentPolynomial']>;
type Matrix = readonly (readonly Polynomial[])[];

function matrix(api: FixtureAPI, entries: readonly (readonly MultivariateInput[])[]): Matrix {
  return entries.map((row) => row.map((value) => api.MultivariateLaurentPolynomial.of(value)));
}

function identity(api: FixtureAPI, size: number): Matrix {
  return Array.from({ length: size }, (_, i) =>
    Array.from({ length: size }, (_, j) => {
      if (i === j) {
        return api.MultivariateLaurentPolynomial.of(1);
      }

      return api.MultivariateLaurentPolynomial.of(0);
    }),
  );
}

function multiply(api: FixtureAPI, left: Matrix, right: Matrix): Matrix {
  return left.map((row) =>
    right.map((_, j) => {
      let result = api.MultivariateLaurentPolynomial.of(0);
      for (let k = 0; k < row.length; k++) {
        if (!row[k].isZero && !right[k][j].isZero) {
          result = result.add(row[k].mul(right[k][j]));
        }
      }

      return result;
    }),
  );
}

function shifted(value: Matrix, scalar: Polynomial): Matrix {
  return value.map((row, i) =>
    row.map((entry, j) => {
      if (i === j) {
        return entry.sub(scalar);
      }

      return entry;
    }),
  );
}

function equal(left: Matrix, right: Matrix): void {
  for (let i = 0; i < left.length; i++) {
    for (let j = 0; j < left.length; j++) {
      assert(left[i][j].equals(right[i][j]), 'Exact F4 matrix identity');
    }
  }
}

function inflated(
  api: FixtureAPI,
  scalar: Polynomial,
  roots: readonly [Polynomial, Polynomial],
): Matrix[] {
  const [a, b] = roots;
  const diagonal = matrix(api, [
    [scalar, 0],
    [0, scalar],
  ]);
  return [
    diagonal,
    diagonal,
    matrix(api, [
      [b, 0],
      [a.neg(), a],
    ]),
    matrix(api, [
      [0, a],
      [b.neg(), a.add(b)],
    ]),
  ];
}

/**
 * Check nine native F4 rows using separate polynomial matrix models.
 * The four linear, four inflated A2, and degree-four (b=8) modules obey
 * all quadratic and braid relations at the actual ordered roots, including
 * zero roots. Their traces certify the two reflection lengths and row labels.
 */
export function verifyF4Representations(
  api: FixtureAPI,
  parameters: readonly (readonly [Polynomial, Polynomial])[],
  words: readonly (readonly number[])[],
  traces: readonly (readonly Polynomial[])[],
): void {
  const [a, b] = parameters[0];
  const [c, d] = parameters[2];
  const models = new Map<number, readonly Matrix[]>();
  for (const [row, roots] of [
    [a, c],
    [a, d],
    [b, c],
    [b, d],
  ].entries()) {
    const long = matrix(api, [[roots[0]]]);
    const short = matrix(api, [[roots[1]]]);
    models.set(row, [long, long, short, short]);
  }

  models.set(4, inflated(api, a, [c, d]));
  models.set(5, inflated(api, b, [c, d]));
  models.set(6, inflated(api, c, [a, b]).reverse());
  models.set(7, inflated(api, d, [a, b]).reverse());
  models.set(8, [
    matrix(api, [
      [b, 0, 0, 0],
      [b, a, 0, 0],
      [0, 0, b, 0],
      [0, 0, b, a],
    ]),
    matrix(api, [
      [a.add(b), b.neg(), 0, 0],
      [a, 0, 0, 0],
      [0, 0, a.add(b), b.neg()],
      [0, 0, a, 0],
    ]),
    matrix(api, [
      [c.add(d), 0, d.neg(), 0],
      [0, c.add(d), 0, d.neg()],
      [c, 0, 0, 0],
      [0, c, 0, 0],
    ]),
    matrix(api, [
      [c, 0, c.neg(), 0],
      [0, c, 0, c.neg()],
      [0, 0, d, 0],
      [0, 0, 0, d],
    ]),
  ]);
  const orders = [
    [1, 3, 2, 2],
    [3, 1, 4, 2],
    [2, 4, 1, 3],
    [2, 2, 3, 1],
  ];

  for (const [row, generators] of models) {
    const one = identity(api, generators[0].length);
    const zero = one.map((entries) => entries.map(() => api.MultivariateLaurentPolynomial.of(0)));
    for (const [s, generator] of generators.entries()) {
      equal(
        multiply(api, shifted(generator, parameters[s][0]), shifted(generator, parameters[s][1])),
        zero,
      );
    }

    for (let i = 0; i < 4; i++) {
      for (let j = i + 1; j < 4; j++) {
        let left = one;
        let right = one;
        for (let k = 0; k < orders[i][j]; k++) {
          if (k % 2 === 0) {
            left = multiply(api, left, generators[i]);
            right = multiply(api, right, generators[j]);
          } else {
            left = multiply(api, left, generators[j]);
            right = multiply(api, right, generators[i]);
          }
        }

        equal(left, right);
      }
    }

    for (const [column, word] of words.entries()) {
      let product = one;
      for (const s of word) {
        assert(Number.isSafeInteger(s) && s >= 0 && s < 4);
        product = multiply(api, product, generators[s]);
      }

      let value = api.MultivariateLaurentPolynomial.of(0);
      for (let i = 0; i < product.length; i++) {
        value = value.add(product[i][i]);
      }
      assert(value.equals(traces[row][column]), 'F4 representation trace in the native row order');
    }
  }
}
