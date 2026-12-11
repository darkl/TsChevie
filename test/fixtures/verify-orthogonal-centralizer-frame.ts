import assert from 'node:assert/strict';
import type { RootDatum, RationalSemisimpleClasses } from '../../src/index.js';
import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
import { requiredFixture } from './FixtureIO.ts';
import type { FixtureAPI } from './FixtureAPI.ts';
import { orthogonalD4FrameFixtures } from './orthogonal-centralizer-frame.ts';

/** The natural SO9 involution -I8+I1, in the actual ambient vector lattice. */
export function orthogonalD4FrameInput(
  api: FixtureAPI,
  q: number,
): {
  readonly group: RootDatum;
  readonly splitting: RationalSemisimpleClasses;
} {
  const group = api.rootdatum('so', 9);
  return {
    group,
    splitting: api.rationalSemisimpleClasses(
      group,
      api.ss(
        group,
        Array.from({ length: 4 }, () => new api.Rational(1, 2)),
      ),
      q,
    ),
  };
}

/** Independent signed degree coefficients, retaining both actual component transports. */
export function verifyOrthogonalD4FrameContributions(
  api: FixtureAPI,
  q: number,
  mixedLabels: boolean,
): number {
  const { group, splitting } = orthogonalD4FrameInput(api, q);
  let checks = 0;
  for (const fixture of orthogonalD4FrameFixtures) {
    const rational = splitting.classes[fixture.rationalIndex];
    let classes = api.unipotentClasses(rational.connectedFrobenius, 0);
    if (mixedLabels) {
      const mixed = api.mixedClasses(splitting, fixture.rationalIndex);
      classes = mixed.unipotentClasses;
      assert.equal(classes.group, rational.connectedFrobenius.W);
      assert.equal(classes.coset, rational.connectedFrobenius);
      assert.equal(mixed.connectedClasses.length, 18 - 4 * fixture.rationalIndex);
      assert.equal(mixed.classes.length, 16 - 2 * fixture.rationalIndex);
    }
    const torus = api.subspets(group, [], fixture.word);
    const intersection = api.semisimpleTorusIntersection(splitting, torus, fixture.rationalIndex);
    assert.equal(intersection.points.length, 1);
    assert.equal(intersection.points[0].transports.length, 2);
    assert.deepEqual(intersection.points[0].point.toJSON(), ['1/2', '1/2', '1/2', '1/2']);
    const argumentsByPoint = intersection.points.map((point) => ({
      point,
      argument: Array.from({ length: fixture.thetaWidth }, () => api.symbolicConstant(-1)),
    }));
    const expression = api.deligneLusztigContributionExpression(
      intersection,
      classes,
      '11111111',
      argumentsByPoint,
    );
    const expected = api.CyclotomicHalfPolynomial.of(
      new api.LaurentPolynomial(fixture.green),
    ).toCanonical(1);
    assert.deepEqual(
      expression.contributions.map((term) => term.green.toCanonical(1)),
      [expected, expected],
    );
    assert.deepEqual(
      expression.contributions.map((term) => term.weight.toString()),
      ['1', '1'],
    );
    assert.deepEqual(
      expression.contributions.map((term) => term.transport),
      intersection.points[0].transports,
    );
    assert.equal(expression.terms.length, 1);
    assert.deepEqual(
      api.CyclotomicHalfPolynomial.of(expression.terms[0].coefficient).toCanonical(1),
      api.CyclotomicHalfPolynomial.of(new api.LaurentPolynomial(fixture.green).mul(2)).toCanonical(
        1,
      ),
    );
    assert.deepEqual(
      expression.terms[0].theta.argument,
      Array.from({ length: fixture.thetaWidth }, () => ({ kind: 'constant', value: -1 })),
    );
    const regular = classes
      .rationalClassesAt(q)
      .filter(([geometric]) => classes.classes[geometric].dimBu === 0);
    assert.equal(regular.length, 2);
    for (const [geometricIndex, componentIndex] of regular) {
      const value = api.deligneLusztigContributionExpression(
        intersection,
        classes,
        { geometricIndex, componentIndex },
        argumentsByPoint,
      );
      assert.deepEqual(
        value.contributions.map((term) => term.green.toCanonical(1)),
        [[[0, ['1']]], [[0, ['1']]]],
      );
      assert.equal(value.terms[0].coefficient.toString(), '2');
    }
    const missed = api.semisimpleTorusIntersection(splitting, torus, 1 - fixture.rationalIndex);
    assert.deepEqual(missed.points, []);
    checks++;
  }
  return checks;
}

/**
 * Compare all generalized Green coefficients in the retained canonical frame
 * with the committed MIT Chevie.jl half-spin oracle. Natural-vector transport
 * changes component actions, while these original labels and indices stay fixed.
 */
export function verifyOrthogonalD4FrameTables(
  api: FixtureAPI,
  fixture: OracleFixtureMap['half-spin-values.json'],
): number {
  assert.equal(fixture.source.revision, 'a0a6890387c924be4e12cf6857c9ede87456be10');
  assert.equal(fixture.source.license, 'MIT');
  const { splitting } = orthogonalD4FrameInput(api, 3);
  let checks = 0;
  for (const selected of [0, 1]) {
    const entry = requiredFixture(
      fixture.cases.find(
        (test) =>
          test.rank === 4 &&
          test.orientation === 1 &&
          test.characteristic === 0 &&
          test.twisted === (selected === 1),
      ),
    );
    const mixed = api.mixedClasses(splitting, selected);
    const table = api.greenTable(mixed.unipotentClasses, { exact: true, fieldSize: 3 });
    assert.deepEqual(table.rowNames, entry.greenRowNames);
    assert.deepEqual(table.columnNames, entry.columnNames);
    assert.deepEqual(table.classes, entry.rationalClasses);
    assert.deepEqual(
      table.scalar.map((row) => row.map((value) => value.toCanonical(4))),
      entry.green,
    );
    checks += entry.green.length * entry.columnNames.length;
  }
  return checks;
}
