import assert from 'node:assert/strict';
import type {
  ConstrainedDeligneLusztigExpression,
  EigenvalueExpression,
  EvenOrthogonalJordanParameter,
  EvenOrthogonalJordanProfile,
} from '../../src/index.js';
import type { FixtureAPI } from './FixtureAPI.ts';

const plus = { kind: 'constant', value: 1 } as const;
const minus = { kind: 'constant', value: -1 } as const;
export const firstFour = { rank: 2, form: 'split', unipotentLabel: '11,2' } as const;
export const secondFour = { ...firstFour, unipotentLabel: '2,11' } as const;

function checkTerms(
  api: FixtureAPI,
  formula: ConstrainedDeligneLusztigExpression<EvenOrthogonalJordanParameter>,
  expected: readonly (readonly [readonly EigenvalueExpression[], readonly number[]])[],
): void {
  const actual = new Map(
    formula.terms.map((term) => [JSON.stringify(term.theta.argument), term.coefficient]),
  );
  assert.equal(actual.size, formula.terms.length);
  assert.equal(actual.size, expected.length);
  for (const [point, coefficients] of expected) {
    const key = JSON.stringify(point);
    const value = actual.get(key);
    assert(value, 'Missing point ' + key);
    assert.deepEqual(value.toJSON(), new api.LaurentPolynomial(coefficients).toJSON(), key);
  }
}

/**
 * SO4 has roots sum and difference. A positive swap fixes the sum root
 * and negates the difference, giving 1+q and 1−q at identity, respectively.
 * Regular unipotence gives 1 on either torus. In SO8 the two orientations
 * can be reversed together. Sum the two products, once per actual point.
 */
export function verifyEvenSimultaneousFormulas(api: FixtureAPI): void {
  const group = api.rootdatum('so', 8);
  const catalog = api.evenOrthogonalClassTypes(group, { scope: 'all' });
  for (const [word, torusSign] of [
    [[1, 3], 1],
    [[0, 3], -1],
  ] as const) {
    for (const [positive, left] of [firstFour, secondFour].entries()) {
      for (const [negative, right] of [firstFour, secondFour].entries()) {
        const profile = { primary: [], plusOne: left, minusOne: right };
        const marked = catalog.classInfo(profile).parameter;
        const direct = api.deligneLusztigExpression(group, word, marked, 2);
        let sign: number = torusSign;
        if (positive !== negative) {
          sign = -sign;
        }
        const sum = [2, 0, 2 * sign];
        checkTerms(api, direct, [
          [[plus, minus], sum],
          [[minus, plus], sum],
        ]);
        const attached = catalog.expression(word, profile, 2);
        assert.deepEqual(attached.terms, direct.terms);
        assert.deepEqual(attached.parameter, marked);
        assert.equal(attached.classInfo.connectedLabels.length, 2);
        const options = { fieldSize: 3, eigenvalues: {} };
        assert(attached.specialize(options).value.equals(4 * (1 + 9 * sign)));
        assert(attached.specialize({ ...options, character: [1, 0] }).value.equals(0));
      }
    }
  }
}

/**
 * A negative singleton and a positive pair have order (q+1)(q²−1).
 * In SO6− the singleton carries x or 1/x. Inverting it requires an
 * inversion on the positive pair, swapping the two SO4 Green factors.
 */
export function verifyEvenMarkedFormulas(api: FixtureAPI): void {
  for (const sign of [1, -1] as const) {
    let catalog = api.evenOrthogonalClassTypes(api.rootdatum('so', 6), { scope: 'all' });
    let degree = 1;
    if (sign === -1) {
      catalog = api.evenOrthogonalClassTypes(api.rootdatum('so-', 6), { scope: 'all' });
      degree = 2;
    }
    const x = { kind: 'eigenvalue', name: 'x1', degree } as const;
    const inverse = { kind: 'power', value: x, exponent: -1 } as const;
    for (const [i, block] of [firstFour, secondFour].entries()) {
      const profile: EvenOrthogonalJordanProfile = {
        primary: [{ degree: 1, sign, partition: [1] }],
        minusOne: block,
      };
      const formula = catalog.expression([2], profile);
      const slope = 1 - 2 * i;
      checkTerms(api, formula, [
        [
          [x, minus],
          [1, slope],
        ],
        [
          [inverse, minus],
          [1, -slope],
        ],
      ]);
      assert.equal(formula.coset, catalog.coset);
      assert.equal(formula.classExists(3), sign === -1);
      assert.equal(formula.classExists(5), true);
      const miss = catalog.expression([1, 2], profile);
      assert.equal(miss.classExists(5), true);
      assert.deepEqual(miss.terms, []);
      assert.deepEqual(miss.conditions, formula.conditions);
      assert.equal(miss.classInfo.name, formula.classInfo.name);
    }
  }
}

/** SO4− has one rational A1 factor over q². A (+1,−1) torus gives 1+q² on identity. */
export function verifyEvenNonsplitFormulas(api: FixtureAPI): void {
  const ambient = api.rootdatum('so-', 8);
  const catalog = api.evenOrthogonalClassTypes(ambient, { scope: 'all' });
  const minusOne = { rank: 2, form: 'nonsplit' } as const;
  const input = { primary: [], plusOne: firstFour, minusOne };
  const formula = catalog.expression([3], input);
  checkTerms(api, formula, [
    [
      [minus, minus, plus],
      [2, 0, 2],
    ],
  ]);
  assert.equal(formula.classInfo.profile.orientation, 'unique');
  assert.equal(formula.classInfo.componentStabilizerOrder, 1n);
  assert.deepEqual(catalog.expression([3], { ...input, plusOne: secondFour }).terms, formula.terms);

  // Distinct regular rational labels survive, even when their values agree.
  const keys = new Set<string>();
  for (const unipotentLabel of ['2,2(11)', '2,2(2)']) {
    const mixed = catalog.expression([3], { ...input, minusOne: { ...minusOne, unipotentLabel } });
    checkTerms(api, mixed, [[[minus, minus, plus], [2]]]);
    keys.add(mixed.classInfo.name);
  }
  assert.equal(keys.size, 2);
  const miss = catalog.expression([1, 2, 3], input);
  assert(miss.classExists(3));
  assert.deepEqual(miss.terms, []);
  assert(miss.specialize({ fieldSize: 3, eigenvalues: {} }).value.equals(0));
  assert.throws(() => catalog.expression([3], { ...input, minusOne: firstFour }), /Witt/);
  assert.throws(
    () => catalog.expression([3], { ...input, minusOne: { ...minusOne, unipotentLabel: '11,2' } }),
    /label/,
  );
}
