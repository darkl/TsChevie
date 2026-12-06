import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { canonicalPolynomial } from './canonical.mjs';
import { productTuples } from './verify-products.mjs';
import { forkRevision, forkUrl } from './verify.mjs';

export function verifyTrialityHCInventory(fixture) {
  assert.equal(fixture.schema, 'chevie-harish-chandra-triality-v1');
  assert.equal(fixture.source.revision, forkRevision);
  assert.equal(fixture.source.url, forkUrl);
  assert.equal(fixture.source.license, 'MIT');
  assert.equal(fixture.polynomialSchema, 'chevie-exact-laurent-v1');
  assert.equal(fixture.cases.length, 48);
  for (const family of ['3D4', '3D4sc', '3gpin8']) {
    for (const orientation of [0, 1]) {
      assert.equal(
        fixture.cases.filter((c) => c.family === family && c.orientation === orientation).length,
        8,
      );
    }
  }

  for (const c of fixture.cases) {
    assert.deepEqual(c.nativePrincipalIndices, [0, 1, 4, 5, 6, 2]);
  }
}

export function verifyTrialityHCCase(api, c) {
  const group = new api.RootDatum(c.simpleRoots, c.simpleCoroots, { rank: c.rank });
  const input = new api.RootDatumCoset(group, c.F);
  const table = api.harishChandraInduction(input, c.leviSimpleRoots);
  const restriction = api.harishChandraRestriction(input, c.leviSimpleRoots);
  const tuples = productTuples(c.factorCharacters.map((f) => f.length));
  const parameters = tuples.map((t) => t.map((j, i) => c.factorCharacters[i][j].parameter));
  const order = parameters.map((p) =>
    c.leviParameters.findIndex((q) => JSON.stringify(q) === JSON.stringify(p)),
  );
  assert(order.every((i) => i >= 0));
  assert.equal(new Set(order).size, order.length);
  assert.deepEqual(
    table.scalar.map((r) => r.map(canonicalPolynomial)),
    order.map((i) => c.induction[i]),
  );
  assert.deepEqual(
    restriction.scalar.map((r) => r.map(canonicalPolynomial)),
    c.restriction.map((r) => order.map((i) => r[i])),
  );
  assert.equal(table.group, group);
  assert.equal(table.coset, input);
  assert.equal(table.levi, restriction.levi);
  assert.equal(table.leviCoset, restriction.leviCoset);
  assert.equal(table.leviCoset.W, table.levi);
  assert.equal(table.levi.rank, c.rank);
  assert.equal(table.sourceGroup, table.levi);
  assert.equal(table.targetGroup, group);
  assert.equal(restriction.sourceGroup, group);
  assert.equal(restriction.targetGroup, table.levi);
  assert.deepEqual(table.levi.simpleroots, c.leviRoots);
  assert.deepEqual(table.levi.simplecoroots, c.leviCoroots);
  assert.deepEqual(table.leviCoset.F, c.leviFrobenius);
  assert.deepEqual(table.leviSimpleRoots, c.leviSimpleRoots);
  assert.deepEqual(table.chain, group.components[0].indices);
  assert.deepEqual(table.blockSizes, c.blockSizes);
  assert.deepEqual(table.blockRoots, c.blockRoots);
  assert.deepEqual(table.factors, c.factors);
  assert.deepEqual(
    table.rowNames,
    tuples.map((t) => t.map((j, i) => c.factorCharacters[i][j].name).join('\\otimes ')),
  );
  assert.deepEqual(
    table.columnNames,
    c.groupCharacters.map((x) => x.name),
  );
  assert.deepEqual(restriction.rowNames, table.columnNames);
  assert.deepEqual(restriction.columnNames, table.rowNames);
  assert.deepEqual(
    table.sourceCharacters.map((x) => x.parameter.factors),
    parameters,
  );
  assert.deepEqual(
    table.targetCharacters.map((x) => x.parameter),
    c.groupCharacters.map((x) => x.parameter),
  );
  for (const field of ['degree', 'fakeDegree']) {
    let expected = c.leviDegrees;

    if (field === 'fakeDegree') {
      expected = c.leviFakeDegrees;
    }

    assert.deepEqual(
      table.sourceCharacters.map((x) => canonicalPolynomial(x[field])),
      order.map((i) => expected[i]),
    );
    assert.deepEqual(
      table.targetCharacters.map((x) => canonicalPolynomial(x[field])),
      c.groupCharacters.map((x) => x[field]),
    );
  }
  const metadata = (x) => [x.a, x.A, x.frobeniusEigenvalue];
  assert.deepEqual(
    table.sourceCharacters.map(metadata),
    tuples.map((t) => {
      if (c.kind === 'full') {
        return metadata(c.factorCharacters[0][t[0]]);
      }

      return [
        t.reduce((s, j, i) => s + c.factorCharacters[i][j].a, 0),
        t.reduce((s, j, i) => s + c.factorCharacters[i][j].A, 0),
        { order: 1, exponent: 0 },
      ];
    }),
  );
  assert.deepEqual(table.targetCharacters.map(metadata), c.groupCharacters.map(metadata));
  assert.deepEqual(canonicalPolynomial(table.parabolicIndex), c.parabolicIndex);
  assert.deepEqual(
    table.inducedDegrees.map(canonicalPolynomial),
    order.map((i) => c.inducedDegrees[i]),
  );
  for (const [i, row] of table.scalar.entries()) {
    let degree = api.CyclotomicHalfPolynomial.of(new api.LaurentPolynomial([]));

    for (const [j, value] of row.entries()) {
      degree = degree.add(
        api.CyclotomicHalfPolynomial.of(table.targetCharacters[j].degree).scale(value),
      );
    }

    assert.deepEqual(
      canonicalPolynomial(degree.toRationalPolynomial()),
      c.inducedDegrees[order[i]],
    );
    assert.deepEqual(table.apply(table.sourceCharacters.map((_, j) => Number(i === j))), row);
  }
  const a = table.sourceCharacters.map((_, i) => BigInt((i % 3) - 1));
  const b = table.targetCharacters.map((_, i) => BigInt((i % 5) - 2));
  const dot = (x, y) => x.reduce((s, v, i) => s + v * y[i], 0n);
  assert.equal(dot(table.apply(a), b), dot(a, restriction.apply(b)));
  assert(Object.isFrozen(table) && Object.isFrozen(table.scalar));
  assert(table.scalar.every(Object.isFrozen));
  assert(Object.isFrozen(table.factors) && table.factors.every(Object.isFrozen));
  return {
    coefficients: 2 * table.scalar.length * table.columnNames.length,
    polynomials: 3 * table.sourceCharacters.length + 2 * table.targetCharacters.length + 1,
  };
}

export function verifyTrialityHCFixtures(api) {
  const fixture = JSON.parse(
    readFileSync(new URL('./oracles/harish-chandra-triality.json', import.meta.url), 'utf8'),
  );
  verifyTrialityHCInventory(fixture);
  const counts = { cases: 0, coefficients: 0, polynomials: 0 };
  for (const c of fixture.cases) {
    const r = verifyTrialityHCCase(api, c);
    counts.cases++;
    counts.coefficients += r.coefficients;
    counts.polynomials += r.polynomials;
  }
  return counts;
}
