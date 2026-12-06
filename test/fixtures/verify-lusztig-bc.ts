import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
import type { FixtureAPI } from './FixtureAPI.ts';
import { readFixture } from './FixtureIO.ts';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { canonicalPolynomial } from './canonical.ts';
import { forkRevision, forkUrl } from './verify.ts';
import { productTuples } from './verify-products.ts';

export function verifyBCLusztigInventory(fixture: OracleFixtureMap['lusztig-bc.json']) {
  assert.equal(fixture.schema, 'chevie-lusztig-bc-v1');
  assert.equal(fixture.source.revision, forkRevision);
  assert.equal(fixture.source.url, forkUrl);
  assert.equal(fixture.source.license, 'MIT');
  assert.equal(fixture.polynomialSchema, 'chevie-exact-laurent-v1');
  assert.equal(fixture.cases.length, 48);
  assert.deepEqual(
    fixture.sourceFiles.map((f) => f.path),
    [
      'src/Lusztig.jl',
      'src/Uch.jl',
      'src/Cosets.jl',
      'src/Chars.jl',
      'src/tbl/weylbc.jl',
      'src/tbl/weyl2a.jl',
      'src/Symbols.jl',
    ],
  );
  assert.equal(
    fixture.sourceFiles[0].sha256,
    '7881269011fa431f921469190d0e8e9e05665c6bbd224c84e1be9e9688ca846e',
  );
  assert(fixture.cases.some((c) => c.comparisonScalars.includes('-1')));
  assert(fixture.cases.some((c) => c.classicalRank === 6));
  assert(
    fixture.cases.some((c) =>
      c.factors.some((f) => f.unitary === true && f.extensionDegree === 2 && f.size === 3),
    ),
  );
  assert(fixture.cases.some((c) => c.permutation !== null));
}

function canonicalMatrix(actual: (import('../../src/index.js').HarishChandraMatrix), expected: ([number, string, string][][][]), label: ("induction") | ("restriction")) {
  assert.equal(actual.length, expected.length, label);
  for (const [i, row] of actual.entries()) {
    assert.equal(row.length, expected[i].length, label);
    for (const [j, value] of row.entries()) {
      assert.deepEqual(canonicalPolynomial(value), expected[i][j], `${label}[${i},${j}]`);
    }
  }
}
function parameter(value: (import('../../src/index.js').ProductCharacterParameter | import('../../src/index.js').PartitionCharacterParameter | import('../../src/index.js').SymbolCharacterParameter | import('../../src/index.js').HarishChandraCharacterParameter)) {
  if (value.kind === 'symbol') {
    const result = { kind: 'symbol', symbol: value.symbol.toJSON() };
    if (value.symbol.degeneracy !== undefined) {
      result.degeneracy = value.symbol.degeneracy;
    }
    return result;
  }
  if (value.kind === 'product') {
    return { kind: 'product', factors: value.factors.map(parameter) };
  }
  assert.equal(value.kind, 'partition');
  return { kind: 'partition', parts: value.parts };
}

export function verifyRationalLeviCase(api: FixtureAPI, c: OracleFixtureMap['lusztig-bc.json']['cases'][number]) {
  const group = new api.RootDatum(c.simpleRoots, c.simpleCoroots, { rank: c.rank });
  const induction = api.lusztigInduction(group, c.leviSimpleRoots, c.twistWord);
  const restriction = api.lusztigRestriction(group, c.leviSimpleRoots, c.twistWord);
  const tuples = productTuples(c.factorCharacters.map((f) => f.length));
  const parameters = tuples.map((t) => t.map((v, i) => c.factorCharacters[i][v].parameter));
  const order = parameters.map((p) =>
    c.leviParameters.findIndex((q) => JSON.stringify(p) === JSON.stringify(q)),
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
  assert.equal(restriction.group, group);
  assert.equal(induction.levi, restriction.levi);
  assert.equal(induction.leviCoset, restriction.leviCoset);
  assert.equal(induction.leviCoset.W, induction.levi);
  assert.deepEqual(induction.leviCoset.F, c.leviFrobenius);
  assert.equal(induction.levi.rank, c.rank);
  assert.deepEqual(induction.levi.simpleroots, c.leviRoots);
  assert.deepEqual(induction.levi.simplecoroots, c.leviCoroots);
  assert.equal(induction.sourceGroup, induction.levi);
  assert.equal(induction.targetGroup, group);
  assert.equal(restriction.sourceGroup, group);
  assert.equal(restriction.targetGroup, induction.levi);
  assert.deepEqual(induction.leviSimpleRoots, c.leviSimpleRoots);
  assert.deepEqual(induction.twistWord, c.twistWord);
  assert.deepEqual(induction.chain, c.chain);
  assert.equal(induction.classicalRank, c.classicalRank);
  assert.deepEqual(induction.classicalRoots, c.classicalRoots);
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
    induction.sourceCharacters.map((x) => x.parameter.factors.map(parameter)),
    parameters,
  );
  assert.deepEqual(
    induction.targetCharacters.map((x) => parameter(x.parameter)),
    c.groupCharacters.map((x) => x.parameter),
  );
  for (const field of ['degree', 'fakeDegree'] as const) {
    const expected = field === 'degree' ? c.leviDegrees : c.leviFakeDegrees;
    assert.deepEqual(
      induction.sourceCharacters.map((x) => canonicalPolynomial(x[field])),
      order.map((i) => expected[i]),
    );
    assert.deepEqual(
      induction.targetCharacters.map((x) => canonicalPolynomial(x[field])),
      c.groupCharacters.map((x) => x[field]),
    );
  }
  const metadata = (x) => ({ a: x.a, A: x.A, frobeniusEigenvalue: x.frobeniusEigenvalue });
  assert.deepEqual(
    induction.sourceCharacters.map(metadata),
    order.map((i) => c.leviMetadata[i]),
  );
  assert.deepEqual(induction.targetCharacters.map(metadata), c.groupMetadata);
  assert.deepEqual(canonicalPolynomial(induction.degreeIndex), c.degreeIndex);
  assert.deepEqual(
    induction.inducedDegrees.map(canonicalPolynomial),
    order.map((i) => c.inducedDegrees[i]),
  );
  for (const [i, row] of induction.scalar.entries()) {
    let degree = api.CyclotomicHalfPolynomial.of(new api.LaurentPolynomial([]));
    for (const [j, value] of row.entries()) {
      degree = degree.add(
        api.CyclotomicHalfPolynomial.of(induction.targetCharacters[j].degree).scale(value),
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
  const dot = (x, y) => x.reduce((sum, v, i) => sum + v * y[i], 0n);
  assert.equal(dot(induction.apply(a), b), dot(a, restriction.apply(b)));
  assert(Object.isFrozen(induction) && Object.isFrozen(induction.scalar));
  assert(induction.scalar.every(Object.isFrozen));
  assert(Object.isFrozen(induction.classicalRoots));
  assert(Object.isFrozen(induction.factors) && induction.factors.every(Object.isFrozen));
  return {
    coefficients: 2 * induction.scalar.length * induction.columnNames.length,
    polynomials: induction.sourceCharacters.length * 3 + induction.targetCharacters.length * 2 + 1,
  };
}

export function verifyBCLusztigCase(api: FixtureAPI, c: OracleFixtureMap['lusztig-bc.json']['cases'][number]) {
  return verifyRationalLeviCase(api, c);
}

export function verifyBCLusztigFixtures(api: FixtureAPI) {
  const fixture = readFixture('lusztig-bc.json', new URL('./oracles/lusztig-bc.json', import.meta.url));
  verifyBCLusztigInventory(fixture);
  const totals = { cases: 0, coefficients: 0, polynomials: 0 };
  for (const c of fixture.cases) {
    const r = verifyBCLusztigCase(api, c);
    totals.cases++;
    totals.coefficients += r.coefficients;
    totals.polynomials += r.polynomials;
  }
  return totals;
}
