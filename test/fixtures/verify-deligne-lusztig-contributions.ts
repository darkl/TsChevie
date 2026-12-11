import assert from 'node:assert/strict';
import type { DeligneLusztigContributionExpression, SymbolicElement } from '../../src/index.js';
import type { FixtureAPI } from './FixtureAPI.ts';
import {
  deligneLusztigMixedFixture,
  deligneLusztigMixedInput,
} from './verify-deligne-lusztig-mixed.ts';
import {
  so5ContributionFixtures,
  type ContributionFixture,
} from './deligne-lusztig-contributions.ts';

export type ContributionResult = DeligneLusztigContributionExpression;

/** Build the contribution input directly from root/class metadata, independently of fusion. */
export function so5ContributionInput(api: FixtureAPI, fieldSize: number, rationalIndex: 0 | 1) {
  const group = api.rootdatum('so', 5);
  const s = api.ss(group, [new api.Rational(1, 2), new api.Rational(1, 2)]);
  const splitting = api.rationalSemisimpleClasses(group, s, fieldSize);
  const torus = api.subspets(group, [], [1]);
  const intersection = api.semisimpleTorusIntersection(splitting, torus, rationalIndex);
  const uc = api.unipotentClasses(splitting.classes[rationalIndex].connectedFrobenius, 0);
  return { group, splitting, torus, intersection, uc };
}

/** Independent SO5 formula: exact coefficients, one point and two separate transports. */
export function verifySO5ContributionCase(
  api: FixtureAPI,
  fixture: ContributionFixture,
  fieldSize: number,
): ContributionResult {
  const { intersection, uc } = so5ContributionInput(api, fieldSize, fixture.rationalIndex);
  assert.ok(uc.rationalClassNamesAt(fieldSize).includes(fixture.label));
  const expression = api.deligneLusztigContributionExpression(
    intersection,
    uc,
    fixture.label,
    intersection.points.map((point) => ({ point, argument: [api.symbolicConstant(-1)] })),
  );
  assert.equal(expression.intersection, intersection);
  assert.equal(expression.uc, uc);
  assert.equal(expression.unipotentClass.label, fixture.label);
  assert.equal(expression.contributions.length, fixture.green.length);
  for (const [i, expected] of fixture.green.entries()) {
    const actual = expression.contributions[i];
    assert.equal(actual.point, intersection.points[0]);
    assert.equal(actual.transport, intersection.points[0].transports[i]);
    assert.equal(actual.weight.toString(), '1');
    assert.deepEqual(
      actual.green.toCanonical(1),
      api.CyclotomicHalfPolynomial.of(new api.LaurentPolynomial(expected)).toCanonical(1),
    );
    assert.equal(actual.transport.componentIndex, i);
    assert.deepEqual(actual.transport.relativeWord, [i]);
  }
  if (fixture.total === undefined) {
    assert.deepEqual(expression.terms, []);
    assert.deepEqual(intersection.points, []);
  } else {
    assert.equal(intersection.points.length, 1);
    assert.deepEqual(intersection.points[0].point.toJSON(), ['1/2', '1/2']);
    assert.equal(expression.terms.length, 1);
    assert.deepEqual(expression.terms[0].theta.argument, [{ kind: 'constant', value: -1 }]);
    assert.deepEqual(
      api.CyclotomicHalfPolynomial.of(expression.terms[0].coefficient).toCanonical(1),
      api.CyclotomicHalfPolynomial.of(new api.LaurentPolynomial(fixture.total)).toCanonical(1),
    );
    assert.notEqual(expression.contributions[0].transport, expression.contributions[1].transport);
  }
  assert(
    Object.isFrozen(expression) &&
      Object.isFrozen(expression.terms) &&
      Object.isFrozen(expression.contributions),
  );
  return expression;
}

/** Compare the adapter with every stored split/missed PGL4 contribution and exact value. */
export function verifyPGL4ContributionFixtures(api: FixtureAPI): number {
  const cases = deligneLusztigMixedFixture().cases.filter(
    (c) => c.family === 'pgl' && c.dimension === 4,
  );
  for (const c of cases) {
    const { mixed, torus } = deligneLusztigMixedInput(api, c);
    const intersection = api.semisimpleTorusIntersection(
      mixed.semisimple,
      torus,
      mixed.semisimpleClass,
    );
    let selected = mixed.classes[c.mixedIndex].representative;
    if (c.representativeIndex !== undefined) {
      selected = mixed.connectedClasses[c.representativeIndex];
    }
    const pointArguments = intersection.points.map((point) => ({
      point,
      argument: point.point.toJSON().map((phase): SymbolicElement => {
        if (phase === '0') {
          return api.symbolicConstant(1);
        }
        assert.equal(phase, '1/2');
        return api.symbolicConstant(-1);
      }),
    }));
    const expression = api.deligneLusztigContributionExpression(
      intersection,
      mixed.unipotentClasses,
      selected,
      pointArguments,
    );
    const numeric = api.deligneLusztigMixedValue(mixed, torus, c.mixedIndex, {
      character: c.character,
      representative: selected,
    });
    assert.equal(expression.contributions.length, c.terms.length);
    for (const [i, expected] of c.terms.entries()) {
      const actual = expression.contributions[i];
      assert.deepEqual(actual.green.toCanonical(1), expected.green);
      assert.deepEqual(actual.point.point.toJSON(), expected.point);
      assert.equal(actual.transport.componentIndex, expected.component);
      assert.equal(actual.weight.toString(), '1');
      assert.deepEqual(actual.green.toCanonical(1), numeric.terms[i].green.toCanonical(1));
    }
    let value = api.CyclotomicNumber.of(0);
    assert.equal(expression.terms.length, intersection.points.length);
    for (const [i, point] of intersection.points.entries()) {
      let expected = new api.LaurentPolynomial([]);
      for (const entry of c.terms.filter(
        (t) => JSON.stringify(t.point) === JSON.stringify(point.point.toJSON()),
      )) {
        for (const [exponent, basis] of entry.green) {
          assert(exponent % 2 === 0);
          assert(basis.slice(1).every((coordinate) => coordinate === '0'));
          expected = expected.add(new api.LaurentPolynomial([BigInt(basis[0])], exponent / 2));
        }
      }
      assert.deepEqual(
        api.CyclotomicHalfPolynomial.of(expression.terms[i].coefficient).toCanonical(1),
        api.CyclotomicHalfPolynomial.of(expected).toCanonical(1),
      );
      assert.deepEqual(
        expression.terms[i].theta.argument,
        pointArguments[i].argument.map((element) => element.expression),
      );
      const phase = point.point.evaluate(c.character);
      const theta = api.CyclotomicNumber.rootOfUnity(
        Number(phase.denominator),
        Number(phase.numerator),
      );
      value = value.add(
        theta.mul(expression.terms[i].coefficient.evaluate(c.fieldSize).toBigInt()),
      );
    }
    assert.deepEqual(value.toCanonical(c.cyclotomicOrder), c.expected);
    assert.deepEqual(
      value.toCanonical(c.cyclotomicOrder),
      numeric.value.toCanonical(c.cyclotomicOrder),
    );
  }
  return cases.length;
}

/** Check odd reference fields while expected coefficients remain polynomials, then reuse PGL4 data. */
export function verifyContributionFixtures(api: FixtureAPI): number {
  let count = verifyPGL4ContributionFixtures(api);
  for (const q of [3, 5, 7, 9]) {
    for (const fixture of so5ContributionFixtures) {
      verifySO5ContributionCase(api, fixture, q);
      count++;
    }
  }
  return count;
}
