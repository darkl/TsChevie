import assert from 'node:assert/strict';
import type { FixtureAPI } from './FixtureAPI.ts';
import type { RootDatum, RationalSemisimpleClasses } from '../../src/index.js';
import {
  orthogonalContributionFixtures,
  type OrthogonalContributionFixture,
} from './orthogonal-mixed-classes.ts';

/** Original SO5 involution, with an optional reordered paired-root frame. */
export function orthogonalMixedInput(
  api: FixtureAPI,
  q: number,
  order?: readonly number[],
): { readonly group: RootDatum; readonly splitting: RationalSemisimpleClasses } {
  let group = api.rootdatum('so', 5);
  if (order !== undefined) {
    group = new api.RootDatum(
      order.map((i) => group.simpleroots[i]),
      order.map((i) => group.simplecoroots[i]),
    );
  }
  const splitting = api.rationalSemisimpleClasses(
    group,
    api.ss(group, [new api.Rational(1, 2), new api.Rational(1, 2)]),
    q,
  );
  return { group, splitting };
}

/** Pin the complete fusion permutation, retaining both rational regular labels. */
export function verifyOrthogonalMixedClasses(api: FixtureAPI, q: number): void {
  const { splitting } = orthogonalMixedInput(api, q);
  const split = api.mixedClasses(splitting, 0);
  assert.deepEqual(
    split.connectedClasses.map((row) => row.name),
    ['11,11', '11,2', '2,11', '2,2(11)', '2,2(2)'],
  );
  assert.deepEqual(
    split.componentActions.map((action) => action.permutation),
    [
      [0, 1, 2, 3, 4],
      [0, 2, 1, 3, 4],
    ],
  );
  assert.deepEqual(
    split.classes.map((cl) => cl.members.map((row) => row.name)),
    [['11,11'], ['11,2', '2,11'], ['2,2(11)'], ['2,2(2)']],
  );
  assert.deepEqual(
    split.classes.map((cl) => cl.componentStabilizerOrder),
    [2n, 1n, 2n, 2n],
  );
  const nonsplit = api.mixedClasses(splitting, 1);
  assert.deepEqual(
    nonsplit.connectedClasses.map((row) => row.name),
    ['11,11', '2,2(11)', '2,2(2)'],
  );
  assert.deepEqual(
    nonsplit.componentActions.map((action) => action.permutation),
    [
      [0, 1, 2],
      [0, 1, 2],
    ],
  );
  assert(nonsplit.classes.every((cl) => cl.members.length === 1));
  assert.equal(new Set([...split.classes, ...nonsplit.classes].map((cl) => cl.label)).size, 7);
}

/** Compare complete symbolic component terms before the exact numeric specialization. */
export function verifyOrthogonalContribution(
  api: FixtureAPI,
  fixture: OrthogonalContributionFixture,
  q: number,
): void {
  const { group, splitting } = orthogonalMixedInput(api, q);
  const mixed = api.mixedClasses(splitting, fixture.rationalIndex);
  const torus = api.subspets(group, [], fixture.word);
  const intersection = api.semisimpleTorusIntersection(splitting, torus, fixture.rationalIndex);
  const selected = mixed.connectedClasses.find((row) => row.name === fixture.label);
  assert(selected !== undefined);
  const classIndex = mixed.classes.findIndex((cl) => cl.members.includes(selected));
  assert(classIndex >= 0);
  const expression = api.deligneLusztigContributionExpression(
    intersection,
    mixed.unipotentClasses,
    selected,
    intersection.points.map((point) => ({
      point,
      argument: [api.symbolicConstant(-1), api.symbolicConstant(-1)],
    })),
  );
  const numeric = api.deligneLusztigMixedValue(mixed, torus, classIndex, {
    representative: selected,
  });
  assert.equal(expression.contributions.length, fixture.green.length);
  assert.equal(numeric.terms.length, fixture.green.length);
  for (const [i, coefficients] of fixture.green.entries()) {
    const term = expression.contributions[i];
    const expected = api.CyclotomicHalfPolynomial.of(
      new api.LaurentPolynomial(coefficients),
    ).toCanonical(1);
    assert.deepEqual(term.green.toCanonical(1), expected);
    assert.deepEqual(numeric.terms[i].green.toCanonical(1), expected);
    assert.equal(term.weight.toString(), '1');
    assert.equal(term.transport, intersection.points[0].transports[i]);
  }
  if (fixture.total === undefined) {
    assert.deepEqual(expression.terms, []);
    assert.deepEqual(intersection.points, []);
    assert(numeric.value.equals(0));
  } else {
    assert.equal(intersection.points.length, 1);
    assert.deepEqual(intersection.points[0].point.toJSON(), ['1/2', '1/2']);
    assert.equal(expression.terms.length, 1);
    assert.deepEqual(expression.terms[0].theta.argument, [
      { kind: 'constant', value: -1 },
      { kind: 'constant', value: -1 },
    ]);
    const expected = new api.LaurentPolynomial(fixture.total);
    assert.deepEqual(
      api.CyclotomicHalfPolynomial.of(expression.terms[0].coefficient).toCanonical(1),
      api.CyclotomicHalfPolynomial.of(expected).toCanonical(1),
    );
    assert(numeric.value.equals(expected.evaluate(q)));
    assert.equal(new Set(expression.contributions.map((term) => term.transport)).size, 2);
  }
}

/** Installed public-API checks, with no Julia or numerical construction of the formulas. */
export function verifyOrthogonalMixedFixtures(api: FixtureAPI): number {
  let count = 0;
  for (const q of [3, 5, 9]) {
    verifyOrthogonalMixedClasses(api, q);
    for (const fixture of orthogonalContributionFixtures) {
      verifyOrthogonalContribution(api, fixture, q);
      count++;
    }
  }
  return count;
}
