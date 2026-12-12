import assert from 'node:assert/strict';
import type { EigenvalueExpression } from '../../src/index.js';
import type { FixtureAPI } from './FixtureAPI.ts';
import { readFixture, requiredFixture } from './FixtureIO.ts';
import { canonicalPolynomial } from './canonical.ts';

// Physical torus cycles in the centralizer of one primary of multiplicity
// three. The ambient permutation is the word times the reversing permutation.
// A length-k relative cycle visits k copies of the entire degree-d orbit.
const relative = [[1, 1, 1], [2, 1], [3]];
const linearWords = [[], [0], [1, 0]];
const unitaryWords = [
  [0, 1, 0, 2, 1, 0, 3, 2, 1, 4, 3, 2],
  [0, 1, 3],
  [3, 2, 1, 0],
];

function phases(fieldDegree: 2 | 6, name: string = 'x1'): readonly EigenvalueExpression[] {
  const x = { kind: 'eigenvalue', name, degree: fieldDegree } as const;
  const inverseF = {
    kind: 'power',
    exponent: -1,
    value: { kind: 'frobenius', value: x, power: 1 },
  } as const;
  if (fieldDegree === 2) {
    return [x, inverseF];
  }
  return [x, inverseF, { kind: 'frobenius', value: x, power: 2 }];
}

// The first eigenvalue in each labeled torus cycle can be chosen independently.
function points(orbit: readonly EigenvalueExpression[], length: number): EigenvalueExpression[][] {
  let result: EigenvalueExpression[][] = [[]];
  for (let i = 0; i < length; i++) {
    result = result.flatMap((prefix) => orbit.map((value) => [...prefix, value]));
  }
  return result;
}

/** All nine Chevie.jl GL3 Green entries at r=q², with both possible starting phases. */
export function verifyEvenUnitaryReturn(api: FixtureAPI): void {
  const oracle = readFixture('type-a.json', new URL('./oracles/type-a.json', import.meta.url));
  const table = requiredFixture(
    oracle.cases.find((c) => c.family === 'gl' && c.dimension === 3 && c.fieldSize === 'symbolic'),
  );
  assert.deepEqual(table.torusPartitions, relative);
  assert.deepEqual(table.classPartitions, relative);
  const G = api.rootdatum('u', 6);
  const catalog = api.unitaryClassTypes(G);
  for (const [i, row] of relative.entries()) {
    for (const [j, partition] of relative.entries()) {
      const info = catalog.classInfo({ primary: [{ degree: 2, partition }] });
      const f = api.deligneLusztigExpression(G, linearWords[i], info.parameter);
      const coefficient = canonicalPolynomial(table.green[i][j]).map(([e, a, b]) => [2 * e, a, b]);
      assert.deepEqual(
        f.terms.map((t) => [canonicalPolynomial(t.coefficient), t.theta.argument]),
        points(phases(2), row.length).map((argument) => [coefficient, argument]),
      );
      assert.deepEqual(
        f.coordinates.map((z) => z.field.degree),
        row.map((k) => 2 * k),
      );
    }
  }
}

/** All nine Chevie.jl U3 Green entries at r=q³, including the mixed (2,1) column. */
export function verifyOddUnitaryReturn(api: FixtureAPI): void {
  const oracle = readFixture(
    'unitary-values.json',
    new URL('./oracles/unitary-values.json', import.meta.url),
  );
  const table = requiredFixture(
    oracle.cases.find((c) => c.family === 'u' && c.dimension === 3 && c.fieldBranch === 2),
  );
  assert.deepEqual(table.greenPartitions, relative);
  assert.deepEqual(table.greenRowNames, ['111', '21', '3']);
  assert.deepEqual(table.columnNames, ['111', '21', '3']);
  const catalog = api.unitaryClassTypes(api.rootdatum('u', 9));
  for (const [i, row] of relative.entries()) {
    for (const [j, partition] of relative.entries()) {
      const f = catalog.expression(unitaryWords[i], { primary: [{ degree: 3, partition }] });
      // The stored oracle uses powers of sqrt(r) with cyclotomic coordinates.
      const coefficient = table.green[i][j].map(([e, coords]) => {
        assert.equal(e % 2, 0);
        assert.deepEqual(coords.slice(1), ['0']);
        return [(3 * e) / 2, coords[0], '0'];
      });
      assert.deepEqual(
        f.terms.map((t) => [canonicalPolynomial(t.coefficient), t.theta.argument]),
        points(phases(6), row.length).map((argument) => [coefficient, argument]),
      );
      assert.deepEqual(
        f.coordinates.map((z) =>
          z.constraints.map((c) => {
            assert(c.kind === 'norm');
            return c.toDegree;
          }),
        ),
        row.map((k) => {
          if (k % 2 === 0) {
            return [];
          }
          return [3 * k];
        }),
      );
    }
  }
}

/** Two allocations in U4(q) × GL2(q²), with a character on the first short cycle. */
export function verifyUnitaryMixedAllocation(api: FixtureAPI): void {
  const catalog = api.unitaryClassTypes(api.rootdatum('u', 8));
  const f = catalog.expression([0], {
    primary: [
      { degree: 1, partition: [1, 1, 1, 1] },
      { degree: 2, partition: [2] },
    ],
  });

  // The marked cycles of the negative permutation are (0617), (25), (34).
  assert.deepEqual(
    f.torus.F.map((row) => row.indexOf(-1)),
    [6, 7, 5, 4, 3, 2, 1, 0],
  );
  assert.deepEqual(f.coordinateWeights, [
    catalog.weightFrame[0],
    catalog.weightFrame[2],
    catalog.weightFrame[3],
  ]);
  assert.deepEqual(
    f.coordinates.map((z) => z.field.degree),
    [4, 2, 2],
  );

  const a = { kind: 'eigenvalue', name: 'x1', degree: 2 } as const;
  const [b, conjugate] = phases(2, 'x2');
  // Both GL2 rows give 1 on a regular unipotent. The U4 identity degrees
  // on (4) and (2,2) are (q+1)(q³+1) times 1−q² and 1+q² respectively.
  const long = canonicalPolynomial(new api.LaurentPolynomial([1, 1, -1, 0, 1, -1, -1]));
  const shorts = canonicalPolynomial(new api.LaurentPolynomial([1, 1, 1, 2, 1, 1, 1]));
  assert.deepEqual(
    f.terms.map((term) => [term.theta.argument, canonicalPolynomial(term.coefficient)]),
    [
      [[a, b, b], long],
      [[a, b, conjugate], long],
      [[a, conjugate, b], long],
      [[a, conjugate, conjugate], long],
      [[b, a, a], shorts],
      [[conjugate, a, a], shorts],
    ],
  );

  // With b primitive in F9×, the square character takes both b and b^(-3) to i.
  const atThree = f.specialize({
    fieldSize: 3,
    eigenvalues: { x1: 0, x2: new api.Rational(1, 8) },
    character: [0, 2, 0],
  });
  assert.deepEqual(atThree.value.toCanonical(4), ['2240', '-3584']);
}

/** Existence depends on the exact orbit supply even when the torus misses the class. */
export function verifyUnitaryMiss(api: FixtureAPI): void {
  const catalog = api.unitaryClassTypes(api.rootdatum('u', 4));
  const f = catalog.expression([0, 1], { primary: [{ degree: 2, partition: [2] }] });
  assert.equal(f.classExists(2), false);
  assert.equal(f.classExists(3), true);
  assert.deepEqual(f.classInfo.conditions[0].available.toJSON(), catalog.orbitCount(2).toJSON());
  assert.deepEqual(f.terms, []);
  assert.throws(
    () => f.specialize({ fieldSize: 2, eigenvalues: { x1: new api.Rational(1, 3) } }),
    RangeError,
  );
  assert.equal(
    f.specialize({ fieldSize: 3, eigenvalues: { x1: new api.Rational(1, 8) } }).value.toString(),
    '0',
  );
}
