import assert from 'node:assert/strict';
import { canonicalPolynomial } from './canonical.ts';
import { partitionParts, productFactors } from './CharacterParameters.ts';
import type { FixtureAPI } from './FixtureAPI.ts';
import { readFixture } from './FixtureIO.ts';
import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
import { productTuples } from './verify-products.ts';
import { forkRevision, forkUrl } from './verify.ts';

export function verifyHarishChandraInventory(fixture: OracleFixtureMap['harish-chandra-a.json']) {
  assert.equal(fixture.schema, 'chevie-harish-chandra-a-v1');
  assert.equal(fixture.source.revision, forkRevision);
  assert.equal(fixture.source.url, forkUrl);
  assert.equal(fixture.source.license, 'MIT');
  assert.equal(fixture.polynomialSchema, 'chevie-exact-laurent-v1');
  assert.deepEqual(
    fixture.sourceFiles.map((f) => f.path),
    ['src/Lusztig.jl', 'src/Uch.jl', 'src/tbl/weyla.jl'],
  );
  assert.equal(
    fixture.sourceFiles[1].sha256,
    '68e70092f3c80ebbe1f1ce865f017a5a41cef2c21e3b3e455024622fbbc10334',
  );
  assert.equal(fixture.cases.length, 16);
  assert.match(fixture.cases[0].restrictionWrapperError, /DimensionMismatch/);
}

function canonicalMatrix(
  actual: import('../../src/index.js').HarishChandraMatrix,
  expected: [number, string, string][][][],
  label: 'induction' | 'restriction',
) {
  assert.equal(actual.length, expected.length, label);
  for (const [i, row] of actual.entries()) {
    assert.equal(row.length, expected[i].length, label);
    for (const [j, c] of row.entries()) {
      assert.deepEqual(canonicalPolynomial(c), expected[i][j], `${label}[${i},${j}]`);
    }
  }
}

export function verifyHarishChandraCase(
  api: FixtureAPI,
  c: OracleFixtureMap['harish-chandra-a.json']['cases'][number],
) {
  const group = new api.RootDatum(c.simpleRoots, c.simpleCoroots, { rank: c.rank });
  const induction = api.harishChandraInduction(group, c.leviSimpleRoots);
  const restriction = api.harishChandraRestriction(group, c.leviSimpleRoots);
  const tuples = productTuples(c.blockCharacters.map((b) => b.length));
  const parameters = tuples.map((t) => t.map((v, i) => c.blockCharacters[i][v].parts));
  const order = parameters.map((p) =>
    c.leviPartitions.findIndex((q) => JSON.stringify(p) === JSON.stringify(q)),
  );
  assert(order.every((i) => i >= 0));
  assert.equal(new Set(order).size, order.length);
  const expected = c.induction;
  canonicalMatrix(
    induction.scalar,
    order.map((i) => expected[i]),
    'induction',
  );
  canonicalMatrix(
    restriction.scalar,
    c.restriction.map((row) => order.map((i) => row[i])),
    'restriction',
  );
  assert.equal(induction.kind, 'induction');
  assert.equal(restriction.kind, 'restriction');
  assert.equal(induction.group, group);
  assert.equal(restriction.group, group);
  assert.equal(induction.levi, restriction.levi);
  assert.equal(induction.sourceGroup, induction.levi);
  assert.equal(induction.targetGroup, group);
  assert.equal(restriction.sourceGroup, group);
  assert.equal(restriction.targetGroup, induction.levi);
  assert.equal(induction.levi.rank, c.rank);
  assert.deepEqual(induction.levi.simpleroots, c.leviRoots);
  assert.deepEqual(induction.levi.simplecoroots, c.leviCoroots);
  assert.deepEqual(induction.leviSimpleRoots, c.leviSimpleRoots);
  assert.deepEqual(induction.chain, c.chain);
  assert.deepEqual(induction.blockSizes, c.blockSizes);
  assert.deepEqual(induction.blockRoots, c.blockRoots);
  const names = tuples.map((t) => t.map((v, i) => c.blockCharacters[i][v].name).join('\\otimes '));
  assert.deepEqual(induction.rowNames, names);
  assert.deepEqual(
    induction.columnNames,
    c.groupCharacters.map((x) => x.name),
  );
  assert.deepEqual(restriction.rowNames, induction.columnNames);
  assert.deepEqual(restriction.columnNames, induction.rowNames);
  assert.deepEqual(
    induction.sourceCharacters.map((x) =>
      productFactors(x.parameter).map((p) => partitionParts(p)),
    ),
    parameters,
  );
  assert.deepEqual(
    induction.targetCharacters.map((x) => partitionParts(x.parameter)),
    c.groupCharacters.map((x) => x.parts),
  );
  assert.deepEqual(
    induction.sourceCharacters.map((x) => canonicalPolynomial(x.degree)),
    order.map((i) => c.leviDegrees[i]),
  );
  assert.deepEqual(
    induction.targetCharacters.map((x) => canonicalPolynomial(x.degree)),
    c.groupCharacters.map((x) => x.degree),
  );
  assert.deepEqual(canonicalPolynomial(induction.parabolicIndex), c.parabolicIndex);
  assert.deepEqual(
    induction.inducedDegrees.map(canonicalPolynomial),
    order.map((i) => c.inducedDegrees[i]),
  );
  for (const [i, row] of induction.scalar.entries()) {
    let degree = api.CyclotomicHalfPolynomial.of(new api.LaurentPolynomial([]));
    for (const [j, multiplicity] of row.entries()) {
      degree = degree.add(
        api.CyclotomicHalfPolynomial.of(induction.targetCharacters[j].degree).scale(multiplicity),
      );
    }
    assert.deepEqual(
      canonicalPolynomial(degree.toRationalPolynomial()),
      c.inducedDegrees[order[i]],
    );
    assert.deepEqual(
      induction.apply(induction.sourceCharacters.map((_, j) => Number(j === i))),
      induction.scalar[i],
    );
  }
  // Exact adjunction on virtual characters in the orthonormal irreducible bases.
  const a = induction.sourceCharacters.map((_, i) => BigInt((i % 3) - 1));
  const b = induction.targetCharacters.map((_, i) => BigInt((i % 5) - 2));
  const dot = (x: readonly bigint[], y: readonly bigint[]): bigint =>
    x.reduce((s, v, i) => s + v * y[i], 0n);
  assert.equal(dot(induction.apply(a), b), dot(a, restriction.apply(b)));
  assert.equal(induction, api.harishChandraInduction(group, [...c.leviSimpleRoots].reverse()));
  assert(Object.isFrozen(induction) && Object.isFrozen(induction.scalar));
  assert(induction.scalar.every(Object.isFrozen));
  return {
    coefficients: induction.scalar.length * induction.targetCharacters.length * 2,
    polynomials: induction.inducedDegrees.length,
  };
}

export function verifyHarishChandraFixtures(api: FixtureAPI) {
  const fixture = readFixture(
    'harish-chandra-a.json',
    new URL('./oracles/harish-chandra-a.json', import.meta.url),
  );
  verifyHarishChandraInventory(fixture);
  const totals = { cases: fixture.cases.length, coefficients: 0, polynomials: 0 };
  for (const c of fixture.cases) {
    const r = verifyHarishChandraCase(api, c);
    totals.coefficients += r.coefficients;
    totals.polynomials += r.polynomials;
  }
  return totals;
}
