import assert from 'node:assert/strict';
import type { Matrix } from '../../src/index.js';
import type { FixtureAPI } from './FixtureAPI.ts';
import {
  so5LiteratureArguments,
  so5LiteratureReference,
  so5LiteratureRows,
  so5QuotientWeights,
  so5ScalarCocharacter,
  so5TorusPullback,
  type SO5LiteratureRow,
} from './SO5Literature.ts';

/** Source and installed public APIs used by the independent SO5 comparison. */
export type SO5LiteratureAPI = Pick<FixtureAPI, 'rootdatum' | 'oddOrthogonalClassTypes'>;

// Small integer identities certify the algebraic quotient; no Green or
// character-value helper enters the independent expected expressions.
function multiply(left: Matrix, right: Matrix): number[][] {
  return left.map((row) =>
    right[0].map((_, j) => row.reduce((sum, value, k) => sum + value * right[k][j], 0)),
  );
}

function transpose(rows: Matrix): number[][] {
  return rows[0].map((_, j) => rows.map((row) => row[j]));
}

function rootPairs(roots: Matrix, coroots: Matrix): string[] {
  return roots.map((root, i) => JSON.stringify([root, coroots[i]])).sort();
}

/** Certify the full quotient lattice, paired roots and total torus Frobenius. */
export function verifySO5LiteratureFrame(api: SO5LiteratureAPI): void {
  const source = api.rootdatum('csp', 4);
  const target = api.rootdatum('so', 5);
  const P = so5QuotientWeights;
  assert.deepEqual(multiply(P, so5ScalarCocharacter), [[0], [0]]);
  const minors = [
    P[0][0] * P[1][1] - P[0][1] * P[1][0],
    P[0][0] * P[1][2] - P[0][2] * P[1][0],
    P[0][1] * P[1][2] - P[0][2] * P[1][1],
  ];
  assert.deepEqual(minors, [1, -1, 2]);
  // A unit minor makes P a primitive basis of the scalar-annihilating lattice.
  assert.deepEqual(
    rootPairs(multiply(target.roots, P), target.coroots),
    rootPairs(source.roots, multiply(source.coroots, transpose(P))),
  );

  let F: Matrix = [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
  ];
  for (const index of so5LiteratureReference.sourceTorusWord) {
    F = multiply(F, source.reflectionMatrices[index]);
  }
  assert.deepEqual(F, [
    [1, 0, 0],
    [1, 0, -1],
    [1, -1, 0],
  ]);
  assert.deepEqual(multiply(P, F), multiply(target.reflectionMatrices[0], P));

  // The source torus coordinates are (z,m), with natural vector weights
  // (z,m/z^q,z^q,m/z). Apply the quotient to all three natural characters.
  const sourceNaturalOrbitWeights: Matrix = [
    [1, 0, 0],
    [0, -1, 1],
    [0, 0, 1],
  ];
  const vectorQuotient: Matrix = [
    [1, 1, -1],
    [-1, 1, 0],
  ];
  assert.deepEqual(multiply(vectorQuotient, sourceNaturalOrbitWeights), so5TorusPullback);
  assert.deepEqual(multiply(so5TorusPullback, [[1], [1], [2]]), [[0], [0]]);

  // At either source match m=N(a), the target points are (a/a^q,1)
  // and (a^q/a,1). This is a substitution in free formal exponents.
  assert.deepEqual(
    multiply(so5TorusPullback, [
      [1, 0],
      [0, 1],
      [1, 1],
    ]),
    [
      [1, -1],
      [0, 0],
    ],
  );
  assert.deepEqual(
    multiply(so5TorusPullback, [
      [0, 1],
      [1, 0],
      [1, 1],
    ]),
    [
      [-1, 1],
      [0, 0],
    ],
  );

  // Sym^2(J2)-I has square 2E13 and cube zero. In odd characteristic
  // this gives exactly the regular partition [3] on the +1 three-space.
  const N: Matrix = [
    [0, 1, 1],
    [0, 0, 2],
    [0, 0, 0],
  ];
  const square = multiply(N, N);
  assert.deepEqual(square, [
    [0, 0, 2],
    [0, 0, 0],
    [0, 0, 0],
  ]);
  assert.deepEqual(multiply(square, N), [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
  ]);
}

/** Compare literal q polynomials and full theta arguments with the orthogonal public route. */
export function verifySO5LiteratureRow(api: SO5LiteratureAPI, row: SO5LiteratureRow): void {
  const catalog = api.oddOrthogonalClassTypes(api.rootdatum('so', 5), { scope: 'all' });
  const formula = catalog.expression(so5LiteratureReference.targetTorusWord, row.profile);
  assert.equal('fieldSize' in formula, false);
  assert.deepEqual(formula.coordinateWeights, [
    [1, 0],
    [0, 1],
  ]);
  assert.deepEqual(formula.torus.F, [
    [-1, 0],
    [0, 1],
  ]);
  assert.deepEqual(
    formula.coordinates.map((element) => element.field.degree),
    [2, 1],
  );
  assert.deepEqual(formula.classInfo.plusOne.partition, row.plusPartition);
  assert.equal(formula.classInfo.plusOne.unipotentLabel, row.profile.plusOne.unipotentLabel);
  assert.equal(formula.classInfo.componentGroupOrder, 1n);
  assert.deepEqual(formula.classInfo.centralizerOrderPolynomial.toJSON(), row.centralizer);
  assert.deepEqual(formula.classInfo.classMultiplicity.toJSON(), {
    valuation: 0,
    coefficients: ['-1/2', '1/2'],
  });
  assert.deepEqual(formula.conditions, [
    { kind: 'characteristic-not', prime: 2 },
    {
      kind: 'not-equal',
      left: { kind: 'power', value: { kind: 'eigenvalue', name: 'x1', degree: 2 }, exponent: 2 },
      right: { kind: 'constant', value: 1 },
    },
  ]);
  assert.deepEqual(formula.elements[0].constraints, [
    {
      kind: 'norm',
      value: { kind: 'eigenvalue', name: 'x1', degree: 2 },
      fromDegree: 2,
      toDegree: 1,
      equals: { kind: 'constant', value: 1 },
    },
  ]);
  const actual = formula.terms.map((term) => ({
    coefficient: term.coefficient.toJSON(),
    argument: term.theta.argument,
  }));
  assert.deepEqual(
    actual,
    so5LiteratureArguments.map((argument) => ({ coefficient: row.coefficient, argument })),
    'SO5 image of Breeding ' + row.sourceClass,
  );
}

/** Pin the signed degree independently of the noncentral source rows. */
export function verifySO5LiteratureDegree(api: SO5LiteratureAPI): void {
  const formula = api
    .oddOrthogonalClassTypes(api.rootdatum('so', 5), { scope: 'all' })
    .expression([0], { primary: [], plusOne: { rank: 2 } });
  assert.equal(formula.terms.length, 1);
  assert.deepEqual(formula.terms[0].coefficient.toJSON(), {
    valuation: 0,
    coefficients: ['1', '0', '0', '0', '-1'],
  });
  assert.deepEqual(formula.terms[0].theta.argument, [
    { kind: 'constant', value: 1 },
    { kind: 'constant', value: 1 },
  ]);
}

/** Replay the source-to-vector-frame certificate and both independent symbolic values. */
export function verifySO5Literature(api: SO5LiteratureAPI): void {
  verifySO5LiteratureFrame(api);
  verifySO5LiteratureDegree(api);
  for (const row of so5LiteratureRows) {
    verifySO5LiteratureRow(api, row);
  }
}
