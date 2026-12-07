// Finite matrix conjugacy, independent of the root-datum and Weyl implementations.
import assert from 'node:assert/strict';
import { digits, type FixtureField } from './FiniteField.ts';

type Rows = readonly (readonly number[])[];

export interface MatrixGroupOptions {
  readonly dimension: number;
  readonly determinantOne?: boolean;
  readonly projective?: boolean;
  readonly unitaryPower?: number;
}

export interface MatrixClass {
  readonly matrix: number[][];
  readonly order: number;
  readonly centralizerOrder: number;
  readonly polynomial: number[];
}

export function identity(n: number): number[][] {
  return Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => Number(i === j)));
}

export function product(A: Rows, B: Rows, field: FixtureField): number[][] {
  return A.map((row) =>
    B.map((_, j) => row.reduce((sum, a, i) => field.add(sum, field.mul(a, B[i][j])), 0)),
  );
}

export function determinant(A: Rows, field: FixtureField): number {
  const rows = A.map((row) => [...row]);
  let result = 1;
  for (let i = 0; i < rows.length; i++) {
    const pivot = rows.findIndex((row, j) => j >= i && row[i] !== 0);
    if (pivot < 0) {
      return 0;
    }
    if (pivot !== i) {
      [rows[i], rows[pivot]] = [rows[pivot], rows[i]];
      result = field.neg(result);
    }
    const diagonal = rows[i][i];
    result = field.mul(result, diagonal);
    rows[i] = rows[i].map((a) => field.mul(a, field.inverse(diagonal)));
    for (let j = i + 1; j < rows.length; j++) {
      const coefficient = rows[j][i];
      rows[j] = rows[j].map((a, k) => field.add(a, field.neg(field.mul(coefficient, rows[i][k]))));
    }
  }
  return result;
}

export function inverse(A: Rows, field: FixtureField): number[][] {
  const I = identity(A.length);
  const rows = A.map((row, i) => [...row, ...I[i]]);
  for (let i = 0; i < A.length; i++) {
    const pivot = rows.findIndex((row, j) => j >= i && row[i] !== 0);
    assert(pivot >= 0);
    [rows[i], rows[pivot]] = [rows[pivot], rows[i]];
    const diagonal = field.inverse(rows[i][i]);
    rows[i] = rows[i].map((a) => field.mul(a, diagonal));
    for (let j = 0; j < A.length; j++) {
      if (j !== i) {
        const coefficient = rows[j][i];
        rows[j] = rows[j].map((a, k) =>
          field.add(a, field.neg(field.mul(coefficient, rows[i][k]))),
        );
      }
    }
  }
  return rows.map((row) => row.slice(A.length));
}

function permutations(n: number): number[][] {
  if (n === 0) {
    return [[]];
  }
  return permutations(n - 1).flatMap((p) =>
    Array.from({ length: n }, (_, i) => [...p.slice(0, i), n - 1, ...p.slice(i)]),
  );
}

/** Expand det(xI-A) by permutations, independently of the runtime trace kernel. */
function characteristicPolynomial(A: Rows, field: FixtureField): number[] {
  const coefficients = Array<number>(A.length + 1).fill(0);
  for (const p of permutations(A.length)) {
    let inversions = 0;
    for (let i = 0; i < p.length; i++) {
      for (let j = i + 1; j < p.length; j++) {
        if (p[i] > p[j]) {
          inversions++;
        }
      }
    }
    let term = [1];
    for (const [i, j] of p.entries()) {
      const next = Array<number>(term.length + 1).fill(0);
      for (let k = 0; k < term.length; k++) {
        next[k] = field.add(next[k], field.neg(field.mul(term[k], A[i][j])));
        if (i === j) {
          next[k + 1] = field.add(next[k + 1], term[k]);
        }
      }
      term = next;
    }
    for (const [i, coefficient] of term.entries()) {
      let signed = coefficient;
      if (inversions % 2 !== 0) {
        signed = field.neg(signed);
      }
      coefficients[i] = field.add(coefficients[i], signed);
    }
  }
  assert.equal(coefficients.at(-1), 1);
  return coefficients;
}

/** Enumerate actual conjugacy classes, then retain the elements of order prime to p. */
export function matrixSemisimpleClasses(
  field: FixtureField,
  options: MatrixGroupOptions,
): {
  groupOrder: number;
  classes: MatrixClass[];
} {
  const n = options.dimension;
  const scalars = Array.from({ length: field.size - 1 }, (_, i) => i + 1).filter((a) => {
    if (options.unitaryPower === undefined) {
      return true;
    }
    return field.pow(a, options.unitaryPower + 1) === 1;
  });
  const key = (A: Rows): string => JSON.stringify(A);
  const canonical = (A: Rows): number[][] => {
    let result = A.map((row) => [...row]);
    if (options.projective === true) {
      for (const scalar of scalars) {
        const candidate = A.map((row) => row.map((a) => field.mul(scalar, a)));
        if (key(candidate) < key(result)) {
          result = candidate;
        }
      }
    }
    return result;
  };
  const I = canonical(identity(n));
  const group = new Map<string, number[][]>();
  for (let code = 0; code < field.size ** (n * n); code++) {
    const entries = digits(code, field.size, n * n);
    const A = Array.from({ length: n }, (_, i) => entries.slice(i * n, (i + 1) * n));
    const det = determinant(A, field);
    if (det === 0 || (options.determinantOne === true && det !== 1)) {
      continue;
    }
    const unitaryPower = options.unitaryPower;
    if (unitaryPower !== undefined) {
      const adjoint = A.map((_, i) => A.map((row) => field.pow(row[i], unitaryPower)));
      if (key(product(A, adjoint, field)) !== key(identity(n))) {
        continue;
      }
    }
    const representative = canonical(A);
    group.set(key(representative), representative);
  }
  const conjugators = [...group.values()].map((A) => ({ A, inverse: inverse(A, field) }));
  const seen = new Set<string>();
  const classes: MatrixClass[] = [];
  for (const A of group.values()) {
    if (seen.has(key(A))) {
      continue;
    }
    const orbit = new Set(
      conjugators.map((g) => key(canonical(product(product(g.A, A, field), g.inverse, field)))),
    );
    for (const image of orbit) {
      assert(group.has(image));
      seen.add(image);
    }
    let power = I;
    let order = 0;
    do {
      power = canonical(product(power, A, field));
      order++;
      assert(order <= group.size);
    } while (key(power) !== key(I));
    if (order % field.prime === 0) {
      continue;
    }
    assert.equal(group.size % orbit.size, 0);
    classes.push({
      matrix: A,
      order,
      centralizerOrder: group.size / orbit.size,
      polynomial: characteristicPolynomial(A, field),
    });
  }
  assert.equal(seen.size, group.size);
  return { groupOrder: group.size, classes };
}
