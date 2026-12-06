import assert from 'node:assert/strict';
import type {
  HarishChandraDirection,
  HarishChandraTable,
  LusztigTable,
  LaurentPolynomial,
} from '../../src/index.js';
import { canonicalPolynomial, type CanonicalTerm } from './canonical.ts';
import type { FixtureAPI } from './FixtureAPI.ts';
import { readFixture } from './FixtureIO.ts';
import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
import { productTuples } from './verify-products.ts';
import { forkRevision, forkUrl } from './verify.ts';

export type FactorCycleLeviCase = OracleFixtureMap['factor-cycle-levi.json']['cases'][number];

export interface FactorCycleLeviCounts {
  readonly coefficients: number;
  readonly polynomials: number;
}

/** Omit trivial model torus slots when aligning return-provider character labels. */
function modelName(name: string): string {
  const parts = name
    .split('\\otimes ')
    .map((part) => part.trim())
    .filter((part) => part !== 'Id');
  if (parts.length === 0) {
    return 'Id';
  }
  return parts.join('\\otimes ');
}

/** Pin exact whole-coset maps and independent return-factor controls, with both graph orientations. */
export function verifyFactorCycleLeviInventory(
  fixture: OracleFixtureMap['factor-cycle-levi.json'],
): void {
  assert.equal(fixture.schema, 'chevie-factor-cycle-levi-v1');
  assert.equal(fixture.polynomialSchema, 'chevie-exact-laurent-v1');
  assert.equal(fixture.source.revision, forkRevision);
  assert.equal(fixture.source.url, forkUrl);
  assert.equal(fixture.source.license, 'MIT');
  assert.equal(fixture.cases.length, 39);
  assert(fixture.cases.some((c) => c.orbitData.some((o) => o.extensionDegree === 3)));
  assert(fixture.cases.some((c) => c.orbitData.length === 2));
  assert.equal(fixture.cases.filter((c) => c.frame === 'transported').length, 2);
  for (const c of fixture.cases) {
    assert.equal(c.sourceOrbitOrder.length, c.sourceCharacters.length);
    assert.equal(c.targetOrbitOrder.length, c.targetCharacters.length);
    assert.equal(new Set(c.sourceOrbitOrder).size, c.sourceCharacters.length);
    assert.equal(new Set(c.targetOrbitOrder).size, c.targetCharacters.length);
    assert.deepEqual(c.induction, c.verifiedInduction);
    assert.deepEqual(
      c.restriction,
      c.targetCharacters.map((_, j) => c.induction.map((r) => r[j])),
    );
    assert.equal(c.principalWeylInduction, null);
  }
}

/** Compare every native coefficient, degree, phase, lattice row and full Frobenius through a public map. */
export function verifyFactorCycleLeviCase(
  api: FixtureAPI,
  c: FactorCycleLeviCase,
  direction: HarishChandraDirection = 'induction',
): FactorCycleLeviCounts {
  const group = new api.RootDatum(c.simpleRoots, c.simpleCoroots, { rank: c.rank });
  const input = new api.RootDatumCoset(group, c.F);
  let table: HarishChandraTable | LusztigTable;
  if (c.kind === 'harishChandra') {
    if (direction === 'induction') {
      table = api.harishChandraInduction(input, c.leviSimpleRoots);
    } else {
      table = api.harishChandraRestriction(input, c.leviSimpleRoots);
    }
  } else if (direction === 'induction') {
    table = api.lusztigInduction(input, c.leviSimpleRoots, c.twistWord);
  } else {
    table = api.lusztigRestriction(input, c.leviSimpleRoots, c.twistWord);
  }
  let source = table.sourceCharacters;
  let target = table.targetCharacters;
  if (direction === 'restriction') {
    source = table.targetCharacters;
    target = table.sourceCharacters;
  }
  const sourceTuples = productTuples(c.orbitData.map((o) => o.reference.sourceCharacters.length));
  const targetTuples = productTuples(c.orbitData.map((o) => o.reference.targetCharacters.length));
  const sourceNames = sourceTuples.map((tuple) =>
    modelName(
      tuple.map((v, i) => c.orbitData[i].reference.sourceCharacters[v].name).join('\\otimes '),
    ),
  );
  const targetNames = targetTuples.map((tuple) =>
    modelName(
      tuple.map((v, i) => c.orbitData[i].reference.targetCharacters[v].name).join('\\otimes '),
    ),
  );
  const rows = source.map((r) => c.sourceOrbitOrder[sourceNames.indexOf(modelName(r.name))]);
  const columns = target.map((r) => c.targetOrbitOrder[targetNames.indexOf(modelName(r.name))]);
  assert(
    rows.every((i) => i !== undefined),
    c.name + ': return-provider source labels',
  );
  assert(
    columns.every((i) => i !== undefined),
    c.name + ': return-provider target labels',
  );
  assert.equal(new Set(rows).size, c.sourceCharacters.length);
  assert.equal(new Set(columns).size, c.targetCharacters.length);
  for (const [i, row] of table.scalar.entries()) {
    for (const [j, value] of row.entries()) {
      let expected: readonly CanonicalTerm[];
      if (direction === 'restriction') {
        expected = c.induction[rows[j]][columns[i]];
      } else {
        expected = c.induction[rows[i]][columns[j]];
      }
      assert.deepEqual(canonicalPolynomial(value), expected, `${c.name}:${direction}[${i},${j}]`);
    }
  }
  assert.equal(table.scalar.length, table.sourceCharacters.length);
  assert(table.scalar.every((r) => r.length === table.targetCharacters.length));
  for (const [characters, expected, order] of [
    [source, c.sourceCharacters, rows],
    [target, c.targetCharacters, columns],
  ] as const) {
    for (const [i, r] of characters.entries()) {
      const e = expected[order[i]];
      assert.deepEqual(canonicalPolynomial(r.degree), e.degree);
      assert.deepEqual(canonicalPolynomial(r.fakeDegree), e.fakeDegree);
      assert.equal(r.a, e.a);
      assert.equal(r.A, e.A);
      assert.deepEqual(r.frobeniusEigenvalue, e.frobeniusEigenvalue);
    }
  }
  assert.deepEqual(
    target.map((r) => r.degree.evaluate(c.fieldSize).toString()),
    columns.map((i) => c.targetDegreesAtField[i]),
  );
  let index: LaurentPolynomial;
  if ('parabolicIndex' in table) {
    index = table.parabolicIndex;
  } else {
    index = table.degreeIndex;
  }
  assert.deepEqual(canonicalPolynomial(index), c.degreeIndex);
  assert.equal(index.evaluate(c.fieldSize).toString(), c.degreeIndexAtField);
  assert.deepEqual(
    table.inducedDegrees.map(canonicalPolynomial),
    rows.map((i) => c.inducedDegrees[i]),
  );
  assert.equal(table.group, group);
  assert.equal(table.coset, input);
  assert.equal(table.levi.rank, c.rank);
  assert.deepEqual(table.leviSimpleRoots, c.leviSimpleRoots);
  assert.deepEqual(table.levi.simpleroots, c.leviRoots);
  assert.deepEqual(table.levi.simplecoroots, c.leviCoroots);
  assert.deepEqual(table.leviCoset?.F, c.leviFrobenius);
  assert.equal(table.leviCoset?.W, table.levi);
  assert.deepEqual(
    [...table.chain].sort((a, b) => a - b),
    Array.from({ length: group.semisimpleRank }, (_, i) => i),
  );
  assert(table.blockRoots.flat().every((i) => c.leviSimpleRoots.includes(i)));
  assert.deepEqual(
    table.rowNames,
    table.sourceCharacters.map((r) => r.name),
  );
  assert.deepEqual(
    table.columnNames,
    table.targetCharacters.map((r) => r.name),
  );
  assert(Object.isFrozen(table) && Object.isFrozen(table.scalar));
  assert(table.scalar.every(Object.isFrozen));
  return {
    coefficients: table.scalar.length * table.targetCharacters.length,
    polynomials: 3 * rows.length + 2 * columns.length + 1,
  };
}

/** Replay every exact orbit reduction in both adjoint directions without starting Julia. */
export function verifyFactorCycleLeviFixtures(
  api: FixtureAPI,
): FactorCycleLeviCounts & { readonly cases: number } {
  const fixture = readFixture(
    'factor-cycle-levi.json',
    new URL('./oracles/factor-cycle-levi.json', import.meta.url),
  );
  verifyFactorCycleLeviInventory(fixture);
  const counts = { cases: fixture.cases.length, coefficients: 0, polynomials: 0 };
  for (const c of fixture.cases) {
    for (const direction of ['induction', 'restriction'] as const) {
      const result = verifyFactorCycleLeviCase(api, c, direction);
      counts.coefficients += result.coefficients;
      counts.polynomials += result.polynomials;
    }
  }
  return counts;
}
