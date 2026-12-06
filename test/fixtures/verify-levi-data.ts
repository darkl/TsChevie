import type { FixtureAPI } from './FixtureAPI.ts';
import assert from 'node:assert/strict';
import { canonicalPolynomial } from './canonical.ts';
import { productTuples } from './verify-products.ts';

function canonicalParameter(parameter) {
  if (parameter.kind === 'symbol') {
    const result = { kind: 'symbol', symbol: parameter.symbol.toJSON() };

    if (parameter.symbol.degeneracy !== undefined) {
      result.degeneracy = parameter.symbol.degeneracy;
    }

    return result;
  }

  if (parameter.kind === 'product') {
    return { kind: 'product', factors: parameter.factors.map(canonicalParameter) };
  }

  return parameter;
}

/** Complete exact matrices, labels and metadata for HC and rational-Levi maps. */
export function verifyLeviData(api: FixtureAPI, c, { group, input, table, restriction, index, expectedIndex }) {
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
  assert.deepEqual(table.chain, c.chain ?? group.components[0].indices);
  assert.deepEqual(table.blockSizes, c.blockSizes);
  assert.deepEqual(table.blockRoots, c.blockRoots);
  if (Object.hasOwn(c, 'factors')) {
    assert.deepEqual(table.factors, c.factors);
  }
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
    table.sourceCharacters.map((x) => x.parameter.factors.map(canonicalParameter)),
    parameters,
  );
  assert.deepEqual(
    table.targetCharacters.map((x) => canonicalParameter(x.parameter)),
    c.groupCharacters.map((x) => x.parameter),
  );
  for (const field of ['degree', 'fakeDegree'] as const) {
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
  const phase = (x) =>
    api.CyclotomicNumber.rootOfUnity(x.frobeniusEigenvalue.order, x.frobeniusEigenvalue.exponent);
  const metadata = (x) => [x.a, x.A, phase(x).toCanonical(24)];
  assert.deepEqual(
    table.sourceCharacters.map(metadata),
    tuples.map((t) => {
      if (t.length === 1) {
        return metadata(c.factorCharacters[0][t[0]]);
      }

      return [
        t.reduce((s, j, i) => s + c.factorCharacters[i][j].a, 0),
        t.reduce((s, j, i) => s + c.factorCharacters[i][j].A, 0),
        t
          .reduce(
            (value, j, i) => value.mul(phase(c.factorCharacters[i][j])),
            api.CyclotomicNumber.of(1),
          )
          .toCanonical(24),
      ];
    }),
  );
  assert.deepEqual(table.targetCharacters.map(metadata), c.groupCharacters.map(metadata));
  assert.deepEqual(canonicalPolynomial(index), expectedIndex);
  assert.deepEqual(
    table.inducedDegrees.map(canonicalPolynomial),
    order.map((i) => c.inducedDegrees[i]),
  );
  const targetDegrees = table.targetCharacters.map((character) =>
    api.CyclotomicHalfPolynomial.of(character.degree),
  );

  for (const [i, row] of table.scalar.entries()) {
    let degree = api.CyclotomicHalfPolynomial.of(new api.LaurentPolynomial([]));

    // Every matrix coefficient is checked above; zero summands need no
    // repeated conversion of high-degree target polynomials.
    for (const [j, value] of row.entries()) {
      if (value !== 0n) {
        degree = degree.add(targetDegrees[j].scale(value));
      }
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
  if (table.factors !== undefined) {
    assert(Object.isFrozen(table.factors) && table.factors.every(Object.isFrozen));
  }
  return {
    coefficients: 2 * table.scalar.length * table.columnNames.length,
    polynomials: 3 * table.sourceCharacters.length + 2 * table.targetCharacters.length + 1,
  };
}
