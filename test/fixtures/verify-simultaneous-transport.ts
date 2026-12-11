import assert from 'node:assert/strict';
import type { MixedClasses, SemisimpleTorusIntersection } from '../../src/index.js';
import type { FixtureAPI } from './FixtureAPI.ts';

// In the natural coordinate order, the first D2 has roots sum, difference,
// the second difference, sum. The (2,2) classes are regular in just one A1.
// Record the sign of the *identity* root: + for a sum and - for a difference.
// A positive swap fixes the sum and negates the difference, so at identity
// its A1 Green factors are 1+q and 1-q. Both regular values are 1.
const orientations = [
  { label: '11,2,2,11', signs: [1, 1] },
  { label: '2,11,11,2', signs: [-1, -1] },
  { label: '11,2,11,2', signs: [1, -1] },
  { label: '2,11,2,11', signs: [-1, 1] },
] as const;

function verifyOrientations(
  api: FixtureAPI,
  mixed: MixedClasses,
  match: SemisimpleTorusIntersection,
  embeddingSign: 1 | -1,
  suffix: string,
  extraGreen: readonly number[],
): void {
  // a and its inverse b are the two choices of order-eight seed up to F.
  const plus = api.symbolicConstant(1);
  const minus = api.symbolicConstant(-1);
  const a = api.symbolicElement('a', { fieldDegree: 2, norm: minus });
  const b = api.symbolicElement('b', { fieldDegree: 2, norm: minus });
  const seeds = new Map([
    ['0', plus],
    ['1/2', minus],
    ['1/8', a],
    ['3/8', api.symbolicFrobenius(a)],
    ['7/8', b],
    ['5/8', api.symbolicFrobenius(b)],
  ]);
  let starts = [0, 2];
  if (suffix.length > 0) {
    starts = [0, 2, 4, 5];
  }
  const charts = match.points.map((point) => {
    const coords = point.point.toJSON();
    return { point, argument: starts.map((i) => seeds.get(coords[i])!) };
  });

  const factor = new api.LaurentPolynomial(extraGreen);
  const orbits = new Set<string>();
  for (const { label, signs } of orientations) {
    const selected = mixed.connectedClasses.find((row) => row.name === label + suffix);
    assert(selected);
    const orbit = mixed.classes.find((c) => c.members.includes(selected));
    assert(orbit);
    orbits.add(orbit.label);
    const opposite = orientations.find((other) =>
      other.signs.every((sign, i) => sign === -signs[i]),
    );
    assert(opposite);
    assert.deepEqual(
      new Set(orbit.members.map((m) => m.name)),
      new Set([label + suffix, opposite.label + suffix]),
    );
    assert.equal(orbit.componentStabilizerOrder, 1n);

    const expression = api.deligneLusztigContributionExpression(
      match,
      mixed.unipotentClasses,
      selected,
      charts,
    );
    const total = new api.LaurentPolynomial([2, 0, 2 * signs[0] * signs[1] * embeddingSign]).mul(
      factor,
    );
    assert.equal(expression.terms.length, match.points.length);
    assert.equal(expression.contributions.length, 2 * match.points.length);
    for (const [i, term] of expression.terms.entries()) {
      assert.deepEqual(
        term.theta.argument,
        charts[i].argument.map((element) => element.expression),
      );
      assert(term.coefficient.equals(total));
      assert.equal(match.points[i].transports.length, 2);
    }

    // Calibrate against the two actual signed swaps in X, independently of
    // the provider's row ordering and of the order of the two transports.
    for (const contribution of expression.contributions) {
      const F = contribution.transport.centralizerTorus.F;
      assert.equal(F[0][1] * F[2][3], embeddingSign);
      const left = new api.LaurentPolynomial([1, signs[0] * F[0][1]]);
      const right = new api.LaurentPolynomial([1, signs[1] * F[2][3]]);
      assert.equal(contribution.weight.toString(), '1');
      assert(contribution.coefficient.equals(left.mul(right).mul(factor)));
    }
  }
  assert.equal(orbits.size, 2);
}

/** Check both ambient D4 positive-cycle embeddings and the two relative orientations. */
export function verifySimultaneousTransport(api: FixtureAPI, q: number): void {
  const group = api.rootdatum('so', 8);
  const h = new api.Rational(1, 2);
  const splitting = api.rationalSemisimpleClasses(group, api.ss(group, [h, h, 0, 0]), q);
  const mixed = api.mixedClasses(splitting, 0);
  assert.deepEqual(mixed.unipotentClasses.group.simpleroots, [
    [1, 1, 0, 0],
    [-1, 1, 0, 0],
    [0, 0, -1, 1],
    [0, 0, 1, 1],
  ]);

  for (const [word, sign] of [
    [[1, 3], 1],
    [[0, 3], -1],
  ] as const) {
    const torus = api.subspets(group, [], word);
    const match = api.semisimpleTorusIntersection(splitting, torus, 0);
    assert.deepEqual(
      match.points.map((p) => p.point.toJSON()),
      [
        ['0', '0', '1/2', '1/2'],
        ['1/2', '1/2', '0', '0'],
      ],
    );
    verifyOrientations(api, mixed, match, sign, '', [1]);
    assert.equal(api.semisimpleTorusIntersection(splitting, torus, 1).points.length, 0);

    const orbit = mixed.classes.find((c) => c.members.some((r) => r.name === '11,2,2,11'));
    assert(orbit);
    assert(api.deligneLusztigMixedValue(mixed, torus, orbit).value.equals(4 * (1 + sign * q * q)));
    assert(
      api
        .deligneLusztigMixedValue(mixed, torus, orbit, { character: [1, 0, 0, 0] })
        .value.equals(0),
    );
  }
}

/** SO4 × SO4 × GL2(q²): the orthogonal component acts diagonally and fixes the return label. */
export function verifySimultaneousReturn(api: FixtureAPI): void {
  const group = api.rootdatum('so', 16);
  const h = new api.Rational(1, 2);
  const a = new api.Rational(1, 8);
  const b = new api.Rational(3, 8);
  const splitting = api.rationalSemisimpleClasses(
    group,
    api.ss(group, [h, h, 0, 0, a, a, b, b]),
    3,
  );
  const mixed = api.mixedClasses(splitting, 0);
  // On each SO4+ there are 5 labels and 3 fixed ones. Burnside gives
  // (5² + 3²)/2 = 17 orbits, each with two independent GL2(q²) choices.
  assert.equal(mixed.connectedClasses.length, 50);
  assert.equal(mixed.classes.length, 34);
  const nonsplit = api.mixedClasses(splitting, 1);
  assert.equal(nonsplit.connectedClasses.length, 18);
  assert.equal(nonsplit.classes.length, 18);

  // (01)(23)(46)(57). Assign the two signs to ordered cycles, then
  // choose one of four primitive eighth roots on each remaining cycle.
  const torus = api.subspets(group, [], [1, 3, 6, 5, 7, 6]);
  const match = api.semisimpleTorusIntersection(splitting, torus, 0);
  assert.equal(match.points.length, 4 * 3 * 4 * 4);
  verifyOrientations(api, mixed, match, 1, ',11,11', [1, 0, 1]);
  verifyOrientations(api, mixed, match, 1, ',2,2', [1]);
}
