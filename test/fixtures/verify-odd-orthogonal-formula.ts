import assert from 'node:assert/strict';
import type {
  ConstrainedDeligneLusztigExpression,
  EigenvalueExpression,
  OddOrthogonalJordanParameter,
  OddOrthogonalJordanProfile,
} from '../../src/index.js';
import type { FixtureAPI } from './FixtureAPI.ts';
import { readFixture, requiredFixture } from './FixtureIO.ts';

type Formula = ConstrainedDeligneLusztigExpression<OddOrthogonalJordanParameter>;

interface MixedFormulaFixture {
  readonly dimension: 5 | 7 | 11;
  readonly profile: OddOrthogonalJordanProfile;
  readonly word: readonly number[];
  readonly points: readonly (readonly EigenvalueExpression[])[];
  /** Coefficients in ascending powers of q at each of the listed points. */
  readonly coefficients: readonly number[];
}

const one = { kind: 'constant', value: 1 } as const;
const minus = { kind: 'constant', value: -1 } as const;

function pair(degree: 1 | 2): readonly EigenvalueExpression[] {
  const x = { kind: 'eigenvalue', name: 'x1', degree } as const;
  return [x, { kind: 'power', value: x, exponent: -1 }];
}

const split = pair(1);
const unitary = pair(2);

// A regular unipotent in the +1 SO3 contributes 1 for either rational
// torus. The other plane can take x or its reciprocal, in its own field.
export const mixedPlane: OddOrthogonalJordanProfile = {
  primary: [{ degree: 1, sign: 1, partition: [1] }],
  plusOne: { rank: 1, unipotentLabel: '2' },
};

function* rankTwo(): Generator<MixedFormulaFixture, void, undefined> {
  yield {
    dimension: 5,
    profile: mixedPlane,
    word: [0],
    points: split.map((x) => [one, x]),
    coefficients: [1],
  };
  yield { dimension: 5, profile: mixedPlane, word: [1], points: [], coefficients: [] };
  const normPlane: OddOrthogonalJordanProfile = {
    ...mixedPlane,
    primary: [{ degree: 1, sign: -1, partition: [1] }],
  };
  yield {
    dimension: 5,
    profile: normPlane,
    word: [0],
    points: unitary.map((x) => [x, one]),
    coefficients: [1],
  };
  yield { dimension: 5, profile: normPlane, word: [], points: [], coefficients: [] };
}

// Assign a split reciprocal plane in SO7. Each leftover pair of positions
// is a B2 torus. Pin the signed cycle types and both subregular columns
// independently of the ambient word matcher and the TS Green calculation.
function* subregular(): Generator<MixedFormulaFixture, void, undefined> {
  const fixture = readFixture(
    'classical-bc.json',
    new URL('./oracles/classical-bc.json', import.meta.url),
  );
  assert.equal(fixture.source.revision, '00aacd4d90da277a3ea1567802c254d94c052cc9');
  const b2 = requiredFixture(
    fixture.cases.find(
      (c) => c.family === 'pso' && c.dimension === 5 && c.fieldSize === 'symbolic',
    ),
  );
  const rows = [
    {
      word: [],
      torus: [[1, 1], []],
      points: split.flatMap((x) => [
        [x, one, one],
        [one, x, one],
        [one, one, x],
      ]),
      linear: [3, 1],
    },
    {
      word: [0],
      torus: [[1], [1]],
      points: split.flatMap((x) => [
        [one, x, one],
        [one, one, x],
      ]),
      linear: [1, -1],
    },
    {
      word: [0, 1, 0, 1],
      torus: [[], [1, 1]],
      points: split.map((x) => [one, one, x]),
      linear: [-1, -3],
    },
    { word: [1], torus: [[2], []], points: split.map((x) => [one, x]), linear: [-1, 1] },
    { word: [0, 1], torus: [[], [2]], points: split.map((x) => [one, x]), linear: [-1, 1] },
  ];
  for (const [index, unipotentLabel] of ['311(11)', '311(2)'].entries()) {
    const column = b2.columnNames.indexOf(unipotentLabel);
    assert(column >= 0);
    const profile = { primary: mixedPlane.primary, plusOne: { rank: 2, unipotentLabel } };
    for (const { word, torus, points, linear } of rows) {
      const row = b2.torusBipartitions[0].findIndex(
        ([p]) => JSON.stringify(p) === JSON.stringify(torus),
      );
      assert(row >= 0);
      assert.deepEqual(b2.green[row][column], [
        [0, '1', '0'],
        [1, String(linear[index]), '0'],
      ]);
      yield { dimension: 7, profile, word, points, coefficients: [1, linear[index]] };
    }
    yield { dimension: 7, profile, word: [1, 2], points: [], coefficients: [] };
  }
}

function* evenSpace(): Generator<MixedFormulaFixture, void, undefined> {
  // For a split −1 four-space the positive two-cycle contributes
  // (1+q)+(1−q) on either orientation of 22. For nonsplit 31 the
  // two rational regular labels both give 1+1 on a negative two-cycle.
  const points = split.map((x) => [minus, x]);
  for (const form of ['split', 'nonsplit'] as const) {
    let labels = ['11,2', '2,11'];
    let hit = [1],
      miss = [0, 1];
    if (form === 'nonsplit') {
      labels = ['2,2(11)', '2,2(2)'];
      hit = [0, 1];
      miss = [1];
    }
    for (const unipotentLabel of labels) {
      const profile = {
        primary: mixedPlane.primary,
        plusOne: { rank: 0 },
        minusOne: { rank: 2, form, unipotentLabel },
      };
      yield { dimension: 7, profile, word: hit, points, coefficients: [2] };
      yield { dimension: 7, profile, word: miss, points: [], coefficients: [] };
    }
  }
}

function* linearSpace(): Generator<MixedFormulaFixture, void, undefined> {
  // The subregular A2 Green polynomial is 1+q*tr_std(w). A three-cycle
  // has trace −1. Ennola replaces q by −q for the unitary form.
  for (const sign of [1, -1] as const) {
    const profile = { primary: [{ degree: 1, sign, partition: [2, 1] }], plusOne: { rank: 0 } };
    let values = split;
    let word = [1, 2];
    if (sign === -1) {
      word = [0, 1, 2];
      values = unitary;
    }
    yield { dimension: 7, profile, word, points: values.map((x) => [x]), coefficients: [1, -sign] };

    // Add a split four-space at −1 to force two independent Green factors.
    // Only the positive two-cycle can fill it, contributing (1+q)+(1−q).
    yield {
      dimension: 11,
      profile: { ...profile, minusOne: { rank: 2, form: 'split', unipotentLabel: '2,11' } },
      word: [...word, 4],
      points: values.map((x) => [x, minus]),
      coefficients: [2, -2 * sign],
    };
  }
}

/** Exact mixed SO formulas with one variable trace and fully specified rational labels. */
const oddMixedFormulas: readonly MixedFormulaFixture[] = [
  ...rankTwo(),
  ...subregular(),
  ...evenSpace(),
  ...linearSpace(),
];

function verifyTerms(expression: Formula, item: MixedFormulaFixture): void {
  const actual = expression.terms
    .map((term) => {
      assert.equal(term.coefficient.valuation, 0);
      assert.deepEqual(term.coefficient.coefficients, item.coefficients.map(BigInt));
      return JSON.stringify(term.theta.argument);
    })
    .sort();
  assert.deepEqual(actual, item.points.map((point) => JSON.stringify(point)).sort());
  assert.deepEqual(expression.conditions[0], { kind: 'characteristic-not', prime: 2 });
  assert.equal(expression.conditions[1].kind, 'not-equal');
}

/** Verify the existing parameter route independently before testing the catalog binding. */
export function verifyMixedParameters(api: FixtureAPI): void {
  for (const item of oddMixedFormulas) {
    const group = api.rootdatum('so', item.dimension);
    const info = api.oddOrthogonalClassTypes(group, { scope: 'all' }).classInfo(item.profile);
    verifyTerms(api.deligneLusztigExpression(group, item.word, info.parameter), item);
  }
}

/** Verify coefficients, formal arguments and retained family data through a fresh installation. */
export function verifyMixedCatalogFormulas(api: FixtureAPI): void {
  for (const item of oddMixedFormulas) {
    const group = api.rootdatum('so', item.dimension);
    const catalog = api.oddOrthogonalClassTypes(group, { scope: 'all' });
    const formula = catalog.expression(item.word, item.profile);
    verifyTerms(formula, item);
    const info = catalog.classInfo(item.profile);
    assert.equal(formula.classInfo.name, info.name);
    assert.deepEqual(formula.classInfo.conditions, info.conditions);
    assert.deepEqual(formula.classInfo.minusOne?.labels, info.minusOne?.labels);
    assert.equal(formula.classInfo.isSemisimple, false);
    assert(formula.classExists(5));
    assert.equal(formula.classExists(3), item.profile.primary[0].sign === -1);
  }
}
