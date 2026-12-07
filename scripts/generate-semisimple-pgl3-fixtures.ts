// Independent finite-field controls for projective regular semisimple classes.
// Solve X*S=lambda*S*X over F2/F4, then count units in its three-dimensional kernel.
import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import type { CanonicalTerm } from '../test/fixtures/canonical.ts';

type FieldSize = 2 | 4;
type Rows = readonly (readonly number[])[];

function fieldMultiply(a: number, b: number, q: FieldSize): number {
  let result = 0;

  if (q === 4) {
    let left = a;
    let right = b;
    while (right !== 0) {
      if (right % 2 !== 0) {
        result ^= left;
      }
      right >>= 1;
      left <<= 1;
      if (left >= q) {
        left ^= 7;
      }
    }
    return result;
  }

  return a * b;
}

function fieldInverse(a: number, q: FieldSize): number {
  assert(a !== 0);
  for (let b = 1; b < q; b++) {
    if (fieldMultiply(a, b, q) === 1) {
      return b;
    }
  }
  throw new Error('Nonzero field element has no inverse');
}

function kernel(rows: Rows, q: FieldSize): number[][] {
  const matrix = rows.map((row) => [...row]);
  const pivots: number[] = [];
  let rank = 0;
  for (let column = 0; column < 9; column++) {
    const found = matrix.findIndex((row, i) => i >= rank && row[column] !== 0);
    if (found < 0) {
      continue;
    }
    [matrix[rank], matrix[found]] = [matrix[found], matrix[rank]];
    const inverse = fieldInverse(matrix[rank][column], q);
    matrix[rank] = matrix[rank].map((x) => fieldMultiply(x, inverse, q));
    for (let i = 0; i < matrix.length; i++) {
      if (i !== rank && matrix[i][column] !== 0) {
        const factor = matrix[i][column];
        matrix[i] = matrix[i].map((x, j) => x ^ fieldMultiply(factor, matrix[rank][j], q));
      }
    }
    pivots.push(column);
    rank++;
  }
  const result: number[][] = [];
  for (let column = 0; column < 9; column++) {
    if (pivots.includes(column)) {
      continue;
    }
    const vector = Array<number>(9).fill(0);
    vector[column] = 1;
    for (const [i, pivot] of pivots.entries()) {
      vector[pivot] = matrix[i][column];
    }
    result.push(vector);
  }
  return result;
}

function determinant(vector: readonly number[], q: FieldSize): number {
  const permutations = [
    [0, 1, 2],
    [1, 2, 0],
    [2, 0, 1],
    [0, 2, 1],
    [2, 1, 0],
    [1, 0, 2],
  ];
  let result = 0;
  for (const p of permutations) {
    result ^= fieldMultiply(fieldMultiply(vector[p[0]], vector[3 + p[1]], q), vector[6 + p[2]], q);
  }
  return result;
}

function commutationSpace(
  S: Rows,
  scalar: number,
  q: FieldSize,
): { scalar: number; dimension: number; invertibleMatrices: string } {
  const equations: number[][] = [];
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      const row = Array<number>(9).fill(0);
      for (let k = 0; k < 3; k++) {
        row[3 * i + k] ^= S[k][j];
        row[3 * k + j] ^= fieldMultiply(scalar, S[i][k], q);
      }
      equations.push(row);
    }
  }
  const basis = kernel(equations, q);
  assert.equal(basis.length, 3);
  let units = 0;
  for (let code = 0; code < q ** basis.length; code++) {
    const vector = Array<number>(9).fill(0);
    let digits = code;
    for (const v of basis) {
      const coefficient = digits % q;
      digits = Math.floor(digits / q);
      for (let j = 0; j < 9; j++) {
        vector[j] ^= fieldMultiply(coefficient, v[j], q);
      }
    }
    if (determinant(vector, q) !== 0) {
      units++;
    }
  }
  return { scalar, dimension: basis.length, invertibleMatrices: String(units) };
}

function galoisMatrix(permutation: readonly number[]): number[][] {
  const inverse = Array<number>(3);
  for (const [i, image] of permutation.entries()) {
    inverse[image] = i;
  }
  return [0, 1].map((i) => {
    const a = inverse[i];
    const b = inverse[i + 1];
    const row = [0, 0];
    for (let j = Math.min(a, b); j < Math.max(a, b); j++) {
      if (a < b) {
        row[j] = 1;
      } else {
        row[j] = -1;
      }
    }
    return row;
  });
}

function canonical(coefficients: readonly number[]): CanonicalTerm[] {
  const result: CanonicalTerm[] = [];
  for (const [exponent, coefficient] of coefficients.entries()) {
    if (coefficient !== 0) {
      result.push([exponent, String(coefficient), '0']);
    }
  }
  return result;
}

function record(q: FieldSize, c: number) {
  const companion = [
    [0, 0, c],
    [1, 0, 0],
    [0, 1, 0],
  ];
  const spaces = Array.from({ length: q - 1 }, (_, i) => commutationSpace(companion, i + 1, q));
  const lifts = spaces.reduce((sum, space) => sum + Number(space.invertibleMatrices), 0);
  assert.equal(lifts % (q - 1), 0);
  const centralizerOrder = lifts / (q - 1);
  let galois: number[];
  let fixed = 1;
  if (q === 4) {
    galois = [0, 1, 2].map((j) => (j + c - 1) % 3);
    fixed = 3;
  } else {
    galois = [0, 2, 1];
  }
  const F = galoisMatrix(galois);
  const coefficients = [F[0][0] * F[1][1] - F[0][1] * F[1][0], -F[0][0] - F[1][1], 1];
  const connectedOrder = coefficients.reduce((sum, a, i) => sum + a * q ** i, 0);
  assert.equal(connectedOrder * fixed, centralizerOrder);
  return {
    name: `PGL3-F${q}-cube-${c}`,
    fieldSize: q,
    cubeScalar: c,
    companion,
    commutationSpaces: spaces,
    eigenvalueFrobenius: galois,
    connectedFrobenius: F,
    componentFixedOrder: String(fixed),
    connectedOrder: String(connectedOrder),
    centralizerOrder: String(centralizerOrder),
    connectedOrderPolynomial: canonical(coefficients),
    centralizerOrderPolynomial: canonical(coefficients.map((x) => fixed * x)),
  };
}

const cases = [record(2, 1), record(4, 1), record(4, 2), record(4, 3)];
assert.deepEqual(
  cases.map((c) => c.centralizerOrder),
  ['3', '27', '63', '63'],
);
const fixture = {
  schema: 'semisimple-rational-pgl3-v1',
  source: {
    kind: 'independent-finite-field-linear-algebra',
    license: 'MIT',
    generator: 'scripts/generate-semisimple-pgl3-fixtures.ts',
  },
  coordinateConvention:
    'PGL3 simple characters e0-e1,e1-e2; the geometric torus point has phases (1/3,1/3).',
  fieldConvention:
    'F4={0,1,alpha,alpha^2} encoded 0,1,2,3 with alpha^2+alpha+1=0; F2 is its prime subfield.',
  classConvention:
    'Companion matrices of X^3-c, for c modulo scalar cubes. Scalar multiplication changes c by a cube; distinct recorded c give distinct rational projective classes.',
  calculation:
    'For each nonzero lambda solve X*S=lambda*S*X, enumerate the q^3 solution vectors and count nonzero determinants. Divide the sum by q-1 for projective scalars.',
  frobeniusConvention:
    'If a^3=c, the eigenvalues a*(1,alpha,alpha^2) are permuted by q-power Frobenius. Its inverse permutation on diagonal coordinates induces the recorded full character matrix.',
  polynomialSchema:
    'Sorted [exponent,a,b] in the exact basis (1,zeta3); b=0 for these integer polynomials.',
  cases,
};
await writeFile(
  new URL('../test/fixtures/oracles/semisimple-rational-pgl3.json', import.meta.url),
  JSON.stringify(fixture, null, 2) + '\n',
);
console.log('Wrote four independent projective finite-field centralizer controls');
