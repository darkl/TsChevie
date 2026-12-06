import assert from 'node:assert/strict';
import { canonicalPolynomial } from './canonical.ts';
import { partitionParts, productFactors } from './CharacterParameters.ts';
import type { FixtureAPI } from './FixtureAPI.ts';
import { readFixture, requiredFixture } from './FixtureIO.ts';
import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
import { productTuples } from './verify-products.ts';
import { forkRevision, forkUrl } from './verify.ts';

export function verifyUnitaryLeviInventory(fixture: OracleFixtureMap['unitary-levi.json']) {
  assert.equal(fixture.schema, 'chevie-unitary-levi-v1');
  assert.equal(fixture.source.revision, forkRevision);
  assert.equal(fixture.source.url, forkUrl);
  assert.equal(fixture.source.license, 'MIT');
  assert.equal(fixture.polynomialSchema, 'chevie-exact-laurent-v1');
  assert.equal(fixture.cases.length, 26);
  assert.equal(fixture.cases.filter((c) => c.kind === 'hc').length, 12);
  assert.deepEqual(
    fixture.sourceFiles.map((f) => f.path),
    ['src/Lusztig.jl', 'src/Uch.jl', 'src/Cosets.jl', 'src/tbl/weyla.jl', 'src/tbl/weyl2a.jl'],
  );
  assert.equal(
    fixture.sourceFiles[0].sha256,
    '7881269011fa431f921469190d0e8e9e05665c6bbd224c84e1be9e9688ca846e',
  );
  assert.match(requiredFixture(fixture.cases[0].restrictionWrapperError), /DimensionMismatch/);
}

function canonicalMatrix(
  actual: import('../../src/index.js').HarishChandraMatrix,
  expected: [number, string, string][][][],
  label: 'induction' | 'restriction',
) {
  assert.equal(actual.length, expected.length, label);

  for (const [i, row] of actual.entries()) {
    assert.equal(row.length, expected[i].length, label);

    for (const [j, value] of row.entries()) {
      assert.deepEqual(canonicalPolynomial(value), expected[i][j], `${label}[${i},${j}]`);
    }
  }
}

export function verifyUnitaryLeviCase(
  api: FixtureAPI,
  c: OracleFixtureMap['unitary-levi.json']['cases'][number],
) {
  const group = new api.RootDatum(c.simpleRoots, c.simpleCoroots, { rank: c.rank });
  const input = new api.RootDatumCoset(group, c.F);
  let induction;
  let restriction;

  if (c.kind === 'hc') {
    induction = api.harishChandraInduction(input, c.leviSimpleRoots);
    restriction = api.harishChandraRestriction(input, c.leviSimpleRoots);
    assert.deepEqual(induction.scalar, api.lusztigInduction(input, c.leviSimpleRoots).scalar);
    assert.deepEqual(restriction.scalar, api.lusztigRestriction(input, c.leviSimpleRoots).scalar);
    assert.deepEqual(canonicalPolynomial(induction.parabolicIndex), c.degreeIndex);
  } else {
    induction = api.lusztigInduction(input, c.leviSimpleRoots, c.twistWord);
    restriction = api.lusztigRestriction(input, c.leviSimpleRoots, c.twistWord);
    assert.deepEqual(canonicalPolynomial(induction.degreeIndex), c.degreeIndex);
    assert.deepEqual(induction.twistWord, c.twistWord);
  }

  const tuples = productTuples(c.factorCharacters.map((f) => f.length));
  const parameters = tuples.map((t) => t.map((v, i) => c.factorCharacters[i][v].parts));
  const order = parameters.map((p) =>
    c.leviPartitions.findIndex((q) => JSON.stringify(p) === JSON.stringify(q)),
  );
  assert(order.every((i) => i >= 0));
  assert.equal(new Set(order).size, order.length);
  canonicalMatrix(
    induction.scalar,
    order.map((i) => c.induction[i]),
    'induction',
  );
  canonicalMatrix(
    restriction.scalar,
    c.restriction.map((row) => order.map((i) => row[i])),
    'restriction',
  );
  assert.equal(induction.group, group);
  assert.equal(induction.coset, input);
  assert.equal(restriction.coset, input);
  assert.equal(induction.levi, restriction.levi);
  assert.equal(induction.sourceGroup, induction.levi);
  assert.equal(induction.targetGroup, group);
  assert.equal(restriction.sourceGroup, group);
  assert.equal(restriction.targetGroup, induction.levi);
  assert.equal(induction.levi.rank, c.rank);
  assert.deepEqual(induction.levi.simpleroots, c.leviRoots);
  assert.deepEqual(induction.levi.simplecoroots, c.leviCoroots);
  assert(induction.leviCoset !== undefined);
  assert.equal(induction.leviCoset.W, induction.levi);
  assert.equal(restriction.leviCoset, induction.leviCoset);
  assert.deepEqual(induction.leviCoset.F, c.leviFrobenius);
  assert.deepEqual(induction.leviSimpleRoots, c.leviSimpleRoots);
  assert.deepEqual(induction.chain, c.chain);
  assert.deepEqual(induction.blockSizes, c.blockSizes);
  assert.deepEqual(induction.blockRoots, c.blockRoots);
  assert.deepEqual(induction.factors, c.factors);
  assert.deepEqual(
    induction.rowNames,
    tuples.map((t) => t.map((v, i) => c.factorCharacters[i][v].name).join('\\otimes ')),
  );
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
    induction.sourceCharacters.map((x) => canonicalPolynomial(x.fakeDegree)),
    order.map((i) => c.leviFakeDegrees[i]),
  );
  assert.deepEqual(
    induction.targetCharacters.map((x) => canonicalPolynomial(x.degree)),
    c.groupCharacters.map((x) => x.degree),
  );
  assert.deepEqual(
    induction.targetCharacters.map((x) => canonicalPolynomial(x.fakeDegree)),
    c.groupCharacters.map((x) => x.fakeDegree),
  );
  assert.deepEqual(
    induction.inducedDegrees.map(canonicalPolynomial),
    order.map((i) => c.inducedDegrees[i]),
  );

  for (const [i, row] of induction.scalar.entries()) {
    let degree = api.CyclotomicHalfPolynomial.of(new api.LaurentPolynomial([]));

    for (const [j, coefficient] of row.entries()) {
      degree = degree.add(
        api.CyclotomicHalfPolynomial.of(induction.targetCharacters[j].degree).scale(coefficient),
      );
    }

    assert.deepEqual(
      canonicalPolynomial(degree.toRationalPolynomial()),
      c.inducedDegrees[order[i]],
    );
    assert.deepEqual(
      induction.apply(induction.sourceCharacters.map((_, j) => Number(i === j))),
      row,
    );
  }

  const a = induction.sourceCharacters.map((_, i) => BigInt((i % 3) - 1));
  const b = induction.targetCharacters.map((_, i) => BigInt((i % 5) - 2));
  const dot = (x: readonly bigint[], y: readonly bigint[]): bigint =>
    x.reduce((sum, v, i) => sum + v * y[i], 0n);
  assert.equal(dot(induction.apply(a), b), dot(a, restriction.apply(b)));
  assert(Object.isFrozen(induction) && Object.isFrozen(induction.scalar));
  assert(induction.scalar.every(Object.isFrozen));
  assert(Object.isFrozen(induction.factors) && induction.factors.every(Object.isFrozen));
  return {
    coefficients: 2 * induction.scalar.length * induction.columnNames.length,
    polynomials: induction.sourceCharacters.length * 3 + induction.targetCharacters.length * 2,
  };
}

export function verifyUnitaryLeviFixtures(api: FixtureAPI) {
  const fixture = readFixture(
    'unitary-levi.json',
    new URL('./oracles/unitary-levi.json', import.meta.url),
  );
  verifyUnitaryLeviInventory(fixture);
  const totals = { cases: 0, coefficients: 0, polynomials: 0 };

  for (const c of fixture.cases) {
    const r = verifyUnitaryLeviCase(api, c);
    totals.cases++;
    totals.coefficients += r.coefficients;
    totals.polynomials += r.polynomials;
  }

  return totals;
}
