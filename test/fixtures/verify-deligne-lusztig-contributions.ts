import assert from 'node:assert/strict';
import type {
  CyclotomicHalfPolynomial,
  DeligneLusztigExpressionTerm,
  Rational,
  SemisimpleTorusIntersection,
  SemisimpleTorusPoint,
  SemisimpleTorusTransport,
  SymbolicElement,
  UnipotentClasses,
} from '../../src/index.js';
import type { FixtureAPI } from './FixtureAPI.ts';
import {
  so5ContributionFixtures,
  type ContributionFixture,
} from './deligne-lusztig-contributions.ts';

/** Minimal test-first boundary, replaced by public types once the adapter exists. */
export interface ContributionResult {
  readonly intersection: SemisimpleTorusIntersection;
  readonly uc: UnipotentClasses;
  readonly unipotentClass: {
    readonly label: string;
    readonly geometricIndex: number;
    readonly componentIndex: number;
  };
  readonly contributions: readonly {
    readonly point: SemisimpleTorusPoint;
    readonly transport: SemisimpleTorusTransport;
    readonly green: CyclotomicHalfPolynomial;
    readonly weight: Rational;
  }[];
  readonly terms: readonly DeligneLusztigExpressionTerm[];
}

interface ContributionExports {
  deligneLusztigContributionExpression(
    intersection: SemisimpleTorusIntersection,
    classes: UnipotentClasses,
    selected: string,
    points: readonly {
      readonly point: SemisimpleTorusPoint;
      readonly argument: readonly SymbolicElement[];
    }[],
  ): ContributionResult;
}

/** Build only root/class metadata; the full mixed catalog has an independent fusion gap. */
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
  const extended = api as FixtureAPI & ContributionExports;
  const expression = extended.deligneLusztigContributionExpression(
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

/** Check several odd fields without substituting them into the expected symbolic formulas. */
export function verifyContributionFixtures(api: FixtureAPI): number {
  let count = 0;
  for (const q of [3, 5, 7, 9]) {
    for (const fixture of so5ContributionFixtures) {
      verifySO5ContributionCase(api, fixture, q);
      count++;
    }
  }
  return count;
}
