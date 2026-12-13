import assert from 'node:assert/strict';
import type { EigenvalueExpression } from '../../src/index.js';
import type { FixtureAPI } from './FixtureAPI.ts';
import {
  enomotoQuarticArguments,
  enomotoQuarticConditions,
  enomotoUnipotentRows,
  type EnomotoUnipotentRow,
} from './EnomotoSp4.ts';

/** Public operations used unchanged against source and freshly installed packages. */
export type EnomotoSp4API = Pick<
  FixtureAPI,
  | 'rootdatum'
  | 'symbolicElement'
  | 'symbolicConstant'
  | 'symbolicFrobenius'
  | 'deligneLusztigExpression'
>;

/** Compare all four formal character terms, their exact coefficients and the norm constraint. */
export function verifyEnomotoQuartic(api: EnomotoSp4API, word: readonly number[]): void {
  const one = api.symbolicConstant(1);
  const a = api.symbolicElement('a', { fieldDegree: 4, norm: one, normToDegree: 2 });
  const formula = api.deligneLusztigExpression(api.rootdatum('sp', 4), word, {
    kind: 'symplectic',
    stratum: 'quartic',
    element: a,
    multiplier: one,
  });
  assert.equal('fieldSize' in formula, false);
  assert.deepEqual(formula.coordinateWeights, [[1, 0]]);
  assert.equal(formula.coordinates.length, 1);
  assert.equal(formula.coordinates[0].field.degree, 4);
  const F = formula.torus.F;
  assert.deepEqual(
    F.map((row) => F[0].map((_, j) => row.reduce((sum, v, k) => sum + v * F[k][j], 0))),
    [
      [-1, 0],
      [0, -1],
    ],
  );
  assert.deepEqual(a.constraints, [
    {
      kind: 'norm',
      value: a.expression,
      fromDegree: 4,
      toDegree: 2,
      equals: one.expression,
    },
  ]);
  assert.deepEqual(formula.elements[0].constraints, a.constraints);
  assert.deepEqual(api.symbolicFrobenius(a, 2).expression, {
    kind: 'power',
    value: a.expression,
    exponent: -1,
  });
  assert.deepEqual(formula.conditions, enomotoQuarticConditions);

  const key = (term: { readonly argument: readonly EigenvalueExpression[] }): string =>
    JSON.stringify(term.argument);
  const actual = formula.terms.map((term) => ({
    coefficient: term.coefficient.toJSON(),
    argument: term.theta.argument,
  }));
  const expected = enomotoQuarticArguments.map((argument) => ({
    coefficient: { valuation: 0, coefficients: ['1'] },
    argument,
  }));
  assert.deepEqual(
    actual.sort((a, b) => key(a).localeCompare(key(b))),
    expected.sort((a, b) => key(a).localeCompare(key(b))),
  );
  assert.equal(new Set(actual.map(key)).size, 4, 'The four theta arguments remain distinct');
}

/** Match the literal degree and long-root transvection entries without a numerical field or theta. */
export function verifyEnomotoUnipotent(
  api: EnomotoSp4API,
  word: readonly number[],
  row: EnomotoUnipotentRow,
): void {
  const one = api.symbolicConstant(1);
  const a = api.symbolicElement('a', { fieldDegree: 4, norm: one, normToDegree: 2 });
  const formula = api.deligneLusztigExpression(api.rootdatum('sp', 4), word, {
    kind: 'symplectic',
    stratum: 'quartic',
    relation: 'scalar',
    element: a,
    multiplier: one,
    unipotentClass: { label: row.label, characteristic: 2 },
  });
  assert.equal('fieldSize' in formula, false);
  assert.deepEqual(
    formula.terms.map((term) => ({
      coefficient: term.coefficient.toJSON(),
      argument: term.theta.argument,
    })),
    [{ coefficient: row.coefficient, argument: [a.expression] }],
    'Enomoto chi5(k) on ' + row.sourceClass,
  );
  assert.deepEqual(formula.conditions, [
    {
      kind: 'equal',
      left: { kind: 'power', value: a.expression, exponent: 2 },
      right: one.expression,
    },
    {
      kind: 'equal',
      left: { kind: 'frobenius', value: a.expression, power: 1 },
      right: a.expression,
    },
    { kind: 'characteristic-is', prime: 2 },
  ]);
}

/** Replay the selected source entries in both Coxeter orientations. */
export function verifyEnomotoSp4(api: EnomotoSp4API): void {
  for (const word of [
    [0, 1],
    [1, 0],
  ]) {
    verifyEnomotoQuartic(api, word);
    for (const row of enomotoUnipotentRows) {
      verifyEnomotoUnipotent(api, word, row);
    }
  }
}
