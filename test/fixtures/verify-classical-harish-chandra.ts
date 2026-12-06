import type {OracleFixtureMap} from './OracleFixtureTypes.ts';
import type { FixtureAPI } from './FixtureAPI.ts';
import assert from 'node:assert/strict';
import { canonicalPolynomial } from './canonical.ts';
import { productTuples } from './verify-products.ts';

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

export function verifyClassicalHarishChandraCase(api: FixtureAPI, c: OracleFixtureMap['harish-chandra-bc.json']['cases'][number], inspect) {
  const group = new api.RootDatum(c.simpleRoots, c.simpleCoroots, { rank: c.rank });
  const induction = api.harishChandraInduction(group, c.leviSimpleRoots);
  const restriction = api.harishChandraRestriction(group, c.leviSimpleRoots);
  const tuples = productTuples(c.factorCharacters.map((f) => f.length));
  const parameters = tuples.map((t) => t.map((v, i) => c.factorCharacters[i][v].parameter));
  const order = parameters.map((p) =>
    c.leviParameters.findIndex((q) => JSON.stringify(p) === JSON.stringify(q)),
  );
  assert(order.every((i) => i >= 0));
  assert.equal(new Set(order).size, order.length);
  const expected = c.induction.map((row) => [...row]);
  for (const [i, source] of c.principalSourceIndices.entries()) {
    for (const [j, target] of c.principalTargetIndices.entries()) {
      expected[source][target] = c.principalWeylInduction[i][j];
    }
  }
  canonicalMatrix(
    induction.scalar,
    order.map((i) => expected[i]),
    'induction',
  );
  canonicalMatrix(
    restriction.scalar,
    c.restriction.map((_, j) => order.map((i) => expected[i][j])),
    'restriction',
  );
  const rawAgrees = c.principalSourceIndices.every((source, i) =>
    c.principalTargetIndices.every(
      (target, j) =>
        JSON.stringify(c.induction[source][target]) ===
        JSON.stringify(c.principalWeylInduction[i][j]),
    ),
  );
  assert.equal(Number(rawAgrees), c.nativePrincipalAgrees);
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
  assert.deepEqual(induction.classicalRank, c.classicalRank);
  assert.deepEqual(induction.classicalRoots, c.classicalRoots);
  assert.deepEqual(induction.blockSizes, c.blockSizes);
  assert.deepEqual(induction.blockRoots, c.blockRoots);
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
  assert.deepEqual(canonicalPolynomial(induction.parabolicIndex), c.parabolicIndex);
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
  assert(induction.scalar.flat().every((x) => x >= 0n));
  assert(Object.isFrozen(induction) && Object.isFrozen(induction.scalar));
  assert(induction.scalar.every(Object.isFrozen));
  assert(Object.isFrozen(induction.classicalRoots));
  inspect?.(induction);
  return {
    coefficients: 2 * induction.scalar.length * induction.columnNames.length,
    polynomials: induction.sourceCharacters.length * 3 + induction.targetCharacters.length * 2 + 1,
  };
}
